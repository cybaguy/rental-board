import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { NEIGHBORHOODS, CATEGORIES } from "@/lib/constants";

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
    const images = formData.getAll("images") as File[];

    if (!name || !category || !description || !dailyRate || !neighborhood || images.length === 0) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    if (images.length > 3) {
      return NextResponse.json({ error: "Maximum 3 images allowed" }, { status: 400 });
    }

    if (!NEIGHBORHOODS.includes(neighborhood) || !CATEGORIES.includes(category)) {
      return NextResponse.json({ error: "Invalid category or neighborhood" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public/uploads");
    await mkdir(uploadDir, { recursive: true });

    const imageUrls: string[] = [];

    for (const image of images) {
      const bytes = await image.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uniqueFilename = `${Date.now()}-${image.name.replace(/\s/g, "-")}`;
      const filePath = path.join(uploadDir, uniqueFilename);
      await writeFile(filePath, buffer);
      imageUrls.push(`/uploads/${uniqueFilename}`);
    }

    const asset = await prisma.asset.create({
      data: {
        ownerId: (session.user as any).id,
        name,
        category,
        description,
        dailyRate,
        imageUrls, // Now an array
        neighborhood,
      },
    });

    return NextResponse.json({ message: "Asset created", asset }, { status: 201 });
  } catch (error) {
    console.error("Asset creation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}