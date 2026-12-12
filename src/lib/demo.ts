export const DEMO_EMAIL_DOMAIN = "@demo.local";

export function isDemoUser(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.endsWith(DEMO_EMAIL_DOMAIN);
}

export async function getDemoListerId(prisma: any): Promise<string | null> {
  const lister = await prisma.user.findUnique({
    where: { email: `demo-lister${DEMO_EMAIL_DOMAIN}` },
    select: { id: true },
  });
  return lister?.id || null;
}

export async function getDemoRenterId(prisma: any): Promise<string | null> {
  const renter = await prisma.user.findUnique({
    where: { email: `demo-renter${DEMO_EMAIL_DOMAIN}` },
    select: { id: true },
  });
  return renter?.id || null;
}

// Returns a Prisma `where` clause to isolate demo data
export async function getDemoRestriction(
  prisma: any,
  email: string | null | undefined
): Promise<{ ownerId?: string; borrowerId?: string } | {}> {
  if (!isDemoUser(email)) return {}; // Real users see everything
  
  if (email === `demo-lister${DEMO_EMAIL_DOMAIN}`) {
    // Lister only sees rentals where THEY are the owner (requests from Renter)
    // They don't see other assets on browse.
    return {}; // Browse page handles lister exclusion separately
  }
  
  if (email === `demo-renter${DEMO_EMAIL_DOMAIN}`) {
    // Renter only sees assets owned by the Lister
    const listerId = await getDemoListerId(prisma);
    if (listerId) return { ownerId: listerId };
  }
  
  return {};
}