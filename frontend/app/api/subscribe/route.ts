import { NextResponse } from 'next/server';
import mailchimp from '@mailchimp/mailchimp_marketing';
import { z } from 'zod';

mailchimp.setConfig({
  apiKey: process.env.MAILCHIMP_API_KEY,
  server: process.env.MAILCHIMP_API_SERVER,
});

// Zod validation schema
const subscribeSchema = z.object({
  email: z.string().email('Invalid email address'),
  firstName: z.string().min(1, 'First name is required'),
  surname: z.string().min(1, 'Surname is required'),
  company: z.string().optional(),
  linkedinUrl: z
    .string()
    .refine(
      (value) =>
        value.length === 0 ||
        /^https?:\/\/(www\.)?linkedin\.com\/.+$/i.test(value),
      'Invalid LinkedIn URL'
    )
    .optional(),
  mobileNumber: z.string()
    .min(10, 'Mobile number must be at least 10 digits')
    .regex(/^[+]?[\d\s\-()]+$/, 'Invalid mobile number format'),
  userType: z.enum(['expert', 'client'], {
    message: 'Please select whether you are interested as an Expert or Client'
  }),
  message: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate request body with Zod
    const validationResult = subscribeSchema.safeParse(body);
    
    if (!validationResult.success) {
      const zodErrors = validationResult.error.issues;
      const errors = zodErrors.map((err) => ({
        field: err.path.join('.'),
        message: err.message
      }));
      
      return NextResponse.json(
        { error: 'Validation failed', errors },
        { status: 400 }
      );
    }

    const { email, firstName, surname, company, linkedinUrl, mobileNumber, userType, message } = validationResult.data;

    // Prepare merge fields for Mailchimp
    const mergeFields: any = {};
    if (firstName) mergeFields.FNAME = firstName;
    if (surname) mergeFields.LNAME = surname;
    if (company) mergeFields.COMPANY = company;
    if (linkedinUrl) mergeFields.LINKEDIN = linkedinUrl;
    if (mobileNumber) mergeFields.PHONE = mobileNumber;
    if (userType) mergeFields.USERTYPE = userType.charAt(0).toUpperCase() + userType.slice(1);
    if (message) mergeFields.MESSAGE = message;

    await mailchimp.lists.addListMember(process.env.MAILCHIMP_AUDIENCE_ID!, {
      email_address: email,
      status: 'subscribed',
      merge_fields: Object.keys(mergeFields).length > 0 ? mergeFields : undefined,
    });

    return NextResponse.json(
      { message: 'Successfully subscribed to our newsletter!' },
      { status: 201 }
    );
  } catch (error: any) {
    // Check if the user is already subscribed
    if (error.response && error.response.body.title === 'Member Exists') {
      return NextResponse.json(
        { error: 'You are already subscribed!' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Something went wrong. Please try again later.' },
      { status: 500 }
    );
  }
}