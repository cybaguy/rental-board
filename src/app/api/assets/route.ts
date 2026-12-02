import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

export async function POST(req: Request) {
  try {
    // 1. Check if the user is logged in
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Read the FormData
    const formData = await req.formData();
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const description = formData.get("description") as string;
    const dailyRate = parseInt(formData.get("dailyRate") as string);
    const image = formData.get("image") as File;

    if (!name || !category || !description || !dailyRate || !image) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // 3. Save the image locally to public/uploads
    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "public/uploads");
    // Ensure the directory exists
    await mkdir(uploadDir, { recursive: true });
    
    const uniqueFilename = `${Date.now()}-${image.name.replace(/\s/g, "-")}`;
    const filePath = path.join(uploadDir, uniqueFilename);
    await writeFile(filePath, buffer);

    // 4. Save the asset to the database
    const asset = await prisma.asset.create({
      data: {
        ownerId: (session.user as any).id,
        name,
        category,
        description,
        dailyRate,
        imageUrl: `/uploads/${uniqueFilename}`, // Store the public URL path
        neighborhood: "Lekki", // Hardcoded for now, we will pull from user profile later
      },
    });

    return NextResponse.json({ message: "Asset created", asset }, { status: 201 });
  } catch (error) {
    console.error("Asset creation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}