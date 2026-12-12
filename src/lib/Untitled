export const DEMO_EMAIL_DOMAIN = "@demo.local";

export function isDemoUser(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.endsWith(DEMO_EMAIL_DOMAIN);
}

// Helper to get the demo lister's ID (useful for filtering)
export async function getDemoListerId(prisma: any): Promise<string | null> {
  const lister = await prisma.user.findUnique({
    where: { email: `demo-lister${DEMO_EMAIL_DOMAIN}` },
    select: { id: true },
  });
  return lister?.id || null;
}

// Helper to restrict queries for demo users
export async function getDemoRestriction(
  prisma: any,
  email: string | null | undefined
): Promise<{ ownerId: string } | {}> {
  if (!isDemoUser(email)) return {};
  
  const listerId = await getDemoListerId(prisma);
  if (!listerId) return {};
  
  return { ownerId: listerId };
}