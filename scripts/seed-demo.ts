// Seed script for demo event with 10 fake users
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://your-project.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "your-anon-key";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface UserData {
  full_name: string;
  username: string;
  email: string;
  password: string;
  city: string;
  whatsapp?: string;
  likes?: string;
  dislikes?: string;
  wishlist?: string[];
}

const fakeUsers: UserData[] = [
  {
    full_name: "Ananya Sharma",
    username: "ananya_sharma",
    email: "ananya@example.com",
    password: "password123",
    city: "Mumbai",
    whatsapp: "+91 98765 43210",
    likes: "cooking, traveling, reading",
    dislikes: "spicy food, horror movies",
    wishlist: ["Gift card Amazon|https://amzn.to/3x|₹500", "Book|https://amzn.to/4y|₹300", "Chocolate|https://amzn.to/5z|₹200"],
  },
  {
    full_name: "Rahul Patel",
    username: "rahul_patel",
    email: "rahul@example.com",
    password: "password123",
    city: "Delhi",
    whatsapp: "+91 98765 43211",
    likes: "gaming, photography, music",
    dislikes: "spicy food, loud noises",
    wishlist: ["Gaming headset|https://amzn.to/6a|₹2000", "Camera|https://amzn.to/7b|₹3000", "Headphones|https://amzn.to/8c|₹1500"],
  },
  {
    full_name: "Priya Singh",
    username: "priya_singh",
    email: "priya@example.com",
    password: "password123",
    city: "Bangalore",
    whatsapp: "+91 98765 43212",
    likes: "dancing, cooking, fitness",
    dislikes: "vegetarian food, early mornings",
    wishlist: ["Yoga mat|https://amzn.to/9d|₹800", "Fitness tracker|https://amzn.to/ae|₹2500", "Dance classes|https://amzn.to/bf|₹1500"],
  },
  {
    full_name: "Vikram Joshi",
    username: "vikram_joshi",
    email: "vikram@example.com",
    password: "password123",
    city: "Pune",
    whatsapp: "+91 98765 43213",
    likes: "reading, hiking, cooking",
    dislikes: "rain, spicy food",
    wishlist: ["Hiking boots|https://amzn.to/10e|₹2500", "Kindle|https://amzn.to/11f|₹3500", "Cookbook|https://amzn.to/12g|₹600"],
  },
  {
    full_name: "Sneha Roy",
    username: "sneha_roy",
    email: "sneha@example.com",
    password: "password123",
    city: "Kolkata",
    whatsapp: "+91 98765 43214",
    likes: "art, music, traveling",
    dislikes: "crowds, spicy food",
    wishlist: ["Paint set|https://amzn.to/13h|₹1200", "Concert tickets|https://amzn.to/14i|₹3000", "Travel voucher|https://amzn.to/15j|₹5000"],
  },
  {
    full_name: "Karan Mehta",
    username: "karan_mehta",
    email: "karan@example.com",
    password: "password123",
    city: "Chennai",
    whatsapp: "+91 98765 43215",
    likes: "photography, cooking, reading",
    dislikes: "cold weather, spicy food",
    wishlist: ["Camera lens|https://amzn.to/16k|₹8000", "Cooking class|https://amzn.to/17l|₹2000", "Book set|https://amzn.to/18m|₹1000"],
  },
  {
    full_name: "Nisha Agarwal",
    username: "nisha_agarwal",
    email: "nisha@example.com",
    password: "password123",
    city: "Hyderabad",
    whatsapp: "+91 98765 43216",
    likes: "dancing, music, fitness",
    dislikes: "spicy food, loud music",
    wishlist: ["Saree|https://amzn.to/19n|₹2500", "Fitness tracker|https://amzn.to/1a|₹2500", "Music classes|https://amzn.to/1b|₹1500"],
  },
  {
    full_name: "Rohit Kapoor",
    username: "rohit_kapoor",
    email: "rohit@example.com",
    password: "password123",
    city: "Ahmedabad",
    whatsapp: "+91 98765 43217",
    likes: "gaming, cooking, reading",
    dislikes: "spicy food, horror movies",
    wishlist: ["Gaming console|https://amzn.to/20c|₹4000", "Cookbook|https://amzn.to/21d|₹800", "Headphones|https://amzn.to/22e|₹1500"],
  },
  {
    full_name: "Anita Desai",
    username: "anita_desai",
    email: "anita@example.com",
    password: "password123",
    city: "Lucknow",
    whatsapp: "+91 98765 43218",
    likes: "reading, cooking, gardening",
    dislikes: "spicy food, rainy season",
    wishlist: ["Gardening tools|https://amzn.to/23f|₹1500", "Book set|https://amzn.to/24g|₹1000", "Saree|https://amzn.to/25h|₹2000"],
  },
  {
    full_name: "Sanjay Verma",
    username: "sanjay_verma",
    email: "sanjay@example.com",
    password: "password123",
    city: "Jaipur",
    whatsapp: "+91 98765 43219",
    likes: "traveling, photography, cooking",
    dislikes: "crowds, spicy food",
    wishlist: ["Travel voucher|https://amzn.to/26i|₹5000", "Camera|https://amzn.to/27j|₹3000", "Book set|https://amzn.to/28k|₹1000"],
  },
];

async function main() {
  console.log("Starting GiftMate seed...\n");

  // 1. Create 10 fake users via auth
  const createdUsers: any[] = [];
  
  for (const userData of fakeUsers) {
    const { data, error } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        data: {
          full_name: userData.full_name,
          username: userData.username,
          city: userData.city,
          whatsapp: userData.whatsapp,
        },
      },
    });

    if (error) {
      console.error(`Error creating user ${userData.email}:`, error.message);
      continue;
    }

    createdUsers.push({
      ...userData,
      supabaseUserId: data.user?.id,
    });
  }

  console.log(`Created ${createdUsers.length} users\n`);

  // 2. Create demo event
  const eventTitle = "Community Christmas Gift Exchange 2026";
  const joinDeadline = new Date();
  joinDeadline.setDate(joinDeadline.getDate() + 7); // 7 days from now
  
  const exchangeDate = new Date();
  exchangeDate.setDate(exchangeDate.getDate() + 21); // 21 days from now

  const { data: eventData, error: eventError } = await supabase
    .from("events")
    .insert({
      host_id: createdUsers[0].supabaseUserId,
      title: eventTitle,
      description: "A festive gift exchange for the community. Join, get paired, and exchange gifts!",
      budget_min: "₹5,000",
      budget_max: "₹10,000",
      join_deadline: joinDeadline.toISOString(),
      exchange_date: exchangeDate.toISOString(),
      max_participants: 10,
      pairing_mode: "secret",
      join_mode: "auto",
      invite_code: "community-christmas-2026",
      status: "pending",
    })
    .select()
    .single();

  if (eventError) {
    console.error("Error creating event:", eventError.message);
    return;
  }

  console.log(`Created event: ${eventTitle} (ID: ${eventData.id})\n`);

  // 3. Join all users to the event
  for (const user of createdUsers) {
    const { error: participantError } = await supabase
      .from("event_participants")
      .upsert({
        event_id: eventData.id,
        user_id: user.supabaseUserId,
        status: "approved",
      });

    if (participantError) {
      console.error(`Error joining user ${user.email}:`, participantError.message);
    } else {
      console.log(`User ${user.username} joined event`);
    }
  }

  console.log("\nAll 10 users joined the event!\n");

  // 4. Run the pairing function
  const { error: pairError } = await supabase.functions.invoke("pair-users", {
    body: { eventId: eventData.id },
  });

  if (pairError) {
    console.error("Error running pairing function:", pairError.message);
  } else {
    console.log("Pairing executed successfully!");
  }

  console.log("\nSeed complete! 🎁");
}

main();