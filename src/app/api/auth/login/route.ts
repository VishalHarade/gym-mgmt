import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword, signJWT } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    // Check if any admin exists in the database
    const adminCount = await prisma.admin.count();

    let admin = null;

    if (adminCount === 0) {
      // Database seeding logic for first startup
      if (username === "admin" && password === "admin123") {
        const hashedPassword = hashPassword("admin123");
        admin = await prisma.admin.create({
          data: {
            username: "admin",
            password: hashedPassword,
            name: "Gym Administrator",
          },
        });
      } else {
        return NextResponse.json(
          {
            error: "No administrator accounts found. Please sign in with the default credentials: admin / admin123",
          },
          { status: 401 }
        );
      }
    } else {
      // Find admin by username
      admin = await prisma.admin.findUnique({
        where: { username },
      });

      if (!admin || !verifyPassword(password, admin.password)) {
        return NextResponse.json(
          { error: "Invalid username or password." },
          { status: 401 }
        );
      }
    }

    // Generate JWT session token
    const token = await signJWT({
      userId: admin.id,
      username: admin.username,
      name: admin.name,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        username: admin.username,
        name: admin.name,
      },
    });

    // Set secure httpOnly cookie
    response.cookies.set("gym_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return response;
  } catch (error) {
    console.error("Login API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
