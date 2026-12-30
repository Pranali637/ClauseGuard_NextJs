import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export default async function getCurrentUser() {
  const session = await auth();

  if (!session?.user?.email) {
    return null;
  }

  await connectDB();

  const user = await User.findOne({
    email: session.user.email.toLowerCase(),
  });

  return user;
}
