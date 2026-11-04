export const IAB_TAXONOMY: Record<string, string[]> = {
  "Arts & Entertainment": ["Books & Literature", "Celebrity Fan/Gossip", "Fine Art", "Humor", "Movies", "Music", "Television"],
  Automotive: ["Auto Parts", "Auto Repair", "Buying/Selling Cars", "Electric Vehicles"],
  Business: ["Business Software", "Entrepreneurship", "Marketing", "Small Business"],
  "Careers": ["Job Search", "Resume Writing", "Workplace Culture"],
  Education: ["Higher Education", "K-12 Education", "Online Learning"],
  Family: ["Children", "Parenting", "Pregnancy"],
  "Food & Drink": ["Cooking", "Dining Out", "Healthy Eating"],
  Gaming: ["Console Games", "Mobile Games", "PC Games"],
  Health: ["Fitness", "Nutrition", "Mental Health"],
  Hobbies: ["Arts & Crafts", "Birdwatching", "Collecting"],
  "Home & Garden": ["Home Improvement", "Interior Design", "Gardening"],
  "Shopping": ["Coupons", "Comparison Shopping", "Luxury"],
  "Technology & Computing": ["Computers", "Consumer Electronics", "Internet"],
  Travel: ["Adventure Travel", "Business Travel", "Hotels"],
};

export const IAB_CATEGORY_OPTIONS = Object.entries(IAB_TAXONOMY).flatMap(([parent, children]) => [
  parent,
  ...children.map((child) => `${parent} > ${child}`),
]);
