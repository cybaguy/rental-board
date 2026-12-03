import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { NEIGHBORHOODS, CATEGORIES } from "@/lib/constants";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const description = formData.get("description") as string;
    const dailyRate = parseInt(formData.get("dailyRate") as string);
    const neighborhood = formData.get("neighborhood") as string;
    const image = formData.get("image") as File;

    if (!name || !category || !description || !dailyRate || !neighborhood || !image) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Backend Validation
    if (!NEIGHBORHOODS.includes(neighborhood)) {
      return NextResponse.json({ error: "Invalid neighborhood" }, { status: 400 });
    }
    if (!CATEGORIES.includes(category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "public/uploads");
    await mkdir(uploadDir, { recursive: true });
    
    const uniqueFilename = `${Date.now()}-${image.name.replace(/\s/g, "-")}`;
    const filePath = path.join(uploadDir, uniqueFilename);
    await writeFile(filePath, buffer);

    const asset = await prisma.asset.create({
      data: {
        ownerId: (session.user as any).id,
        name,
        category,
        description,
        dailyRate,
        imageUrl: `/uploads/${uniqueFilename}`,
        neighborhood, // Now using the validated dropdown value!
      },
    });

    return NextResponse.json({ message: "Asset created", asset }, { status: 201 });
  } catch (error) {
    console.error("Asset creation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}