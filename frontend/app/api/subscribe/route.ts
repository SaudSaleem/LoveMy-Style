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
  firstName: z.string().min(1, 'First name is required').optional(),
  surname: z.string().min(1, 'Surname is required').optional(),
  company: z.string().optional(),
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

    const { email, firstName, surname, company } = validationResult.data;

    // Prepare merge fields for Mailchimp
    const mergeFields: any = {};
    if (firstName) mergeFields.FNAME = firstName;
    if (surname) mergeFields.LNAME = surname;
    if (company) mergeFields.COMPANY = company;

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