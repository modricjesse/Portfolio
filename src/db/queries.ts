import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { endorsements, inquiries, projects } from './schema.ts';

export async function listUserInquiries(userId: number) {
  try {
    return await db
      .select()
      .from(inquiries)
      .where(eq(inquiries.userId, userId))
      .orderBy(desc(inquiries.createdAt));
  } catch (error) {
    console.error('Database query failed (listUserInquiries):', error);
    throw new Error('Unable to load inquiries right now.', { cause: error });
  }
}

export async function createInquiryRecord(input: {
  userId: number;
  senderName: string;
  senderEmail: string;
  pillar: string;
  subject: string;
  message: string;
}) {
  try {
    const rows = await db
      .insert(inquiries)
      .values({
        userId: input.userId,
        senderName: input.senderName,
        senderEmail: input.senderEmail,
        pillar: input.pillar,
        subject: input.subject,
        message: input.message,
        status: 'received',
      })
      .returning();
    return rows[0];
  } catch (error) {
    console.error('Database insert failed (createInquiryRecord):', error);
    throw new Error('Unable to save your inquiry. Please try again.', { cause: error });
  }
}

export async function deleteInquiryRecord(id: number, userId: number) {
  try {
    const deleted = await db
      .delete(inquiries)
      .where(and(eq(inquiries.id, id), eq(inquiries.userId, userId)))
      .returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed (deleteInquiryRecord):', error);
    throw new Error('Unable to remove inquiry. Please try again.', { cause: error });
  }
}

export async function listEndorsements() {
  try {
    return await db
      .select({
        id: endorsements.id,
        userId: endorsements.userId,
        authorName: endorsements.authorName,
        authorRole: endorsements.authorRole,
        pillar: endorsements.pillar,
        quote: endorsements.quote,
        createdAt: endorsements.createdAt,
      })
      .from(endorsements)
      .orderBy(desc(endorsements.createdAt));
  } catch (error) {
    console.error('Database query failed (listEndorsements):', error);
    throw new Error('Unable to load endorsements right now.', { cause: error });
  }
}

export async function createEndorsementRecord(input: {
  userId: number;
  authorName: string;
  authorRole: string;
  pillar: string;
  quote: string;
}) {
  try {
    const rows = await db
      .insert(endorsements)
      .values(input)
      .returning();
    return rows[0];
  } catch (error) {
    console.error('Database insert failed (createEndorsementRecord):', error);
    throw new Error('Unable to post endorsement. Please try again.', { cause: error });
  }
}

export async function deleteEndorsementRecord(id: number, userId: number) {
  try {
    const deleted = await db
      .delete(endorsements)
      .where(and(eq(endorsements.id, id), eq(endorsements.userId, userId)))
      .returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed (deleteEndorsementRecord):', error);
    throw new Error('Unable to delete endorsement. Please try again.', { cause: error });
  }
}

export async function listUserProjects(userId: number) {
  try {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(desc(projects.createdAt));
  } catch (error) {
    console.error('Database query failed (listUserProjects):', error);
    throw new Error('Unable to load custom projects right now.', { cause: error });
  }
}

export async function createProjectRecord(input: {
  userId: number;
  title: string;
  categoryLabel: string;
  pillar: string;
  summary: string;
  tags: string;
  linkLabel: string;
  linkUrl: string;
}) {
  try {
    const rows = await db
      .insert(projects)
      .values(input)
      .returning();
    return rows[0];
  } catch (error) {
    console.error('Database insert failed (createProjectRecord):', error);
    throw new Error('Unable to save project entry. Please try again.', { cause: error });
  }
}

export async function deleteProjectRecord(id: number, userId: number) {
  try {
    const deleted = await db
      .delete(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed (deleteProjectRecord):', error);
    throw new Error('Unable to remove project entry. Please try again.', { cause: error });
  }
}
