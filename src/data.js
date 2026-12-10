export const camps = [
  { id: 'tekong', name: 'Tekong Camp', location: 'Pulau Tekong' },
  { id: 'pasir-laba', name: 'Pasir Laba Camp', location: 'Western Singapore' },
  { id: 'bedok', name: 'Bedok Camp', location: 'Eastern Singapore' },
];

export const periods = [
  { id: 'breakfast', name: 'Breakfast', time: '06:00 – 08:00' },
  { id: 'lunch', name: 'Lunch', time: '11:30 – 13:30' },
  { id: 'dinner', name: 'Dinner', time: '17:30 – 19:30' },
];

const makeDish = (name, description, tags, nutrition, yes, no, stars, comment) => ({
  name, description, tags, nutrition, yes, no, stars, comment,
});

export const menus = {
  tekong: {
    breakfast: makeDish('Kaya Toast Set', 'Toasted bread with kaya and butter, soft-boiled eggs and kopi.', ['Vegetarian', 'Egg · Wheat · Milk'], [435, 16, 52, 18], 22, 7, [0, 1, 2, 7, 9], 'The kaya toast was crisp and the eggs were just right.'),
    lunch: makeDish('Hainanese Chicken Rice', 'Tender poached chicken with fragrant rice, fresh cucumber and house chilli.', ['High Protein', 'Contains Soy'], [620, 35, 68, 23], 42, 10, [0, 1, 3, 11, 16], 'Chicken was tender and the chilli had a good kick.'),
    dinner: makeDish('Sliced Fish Soup', 'Clear fish broth with sliced fish, leafy greens and steamed rice.', ['High Protein', 'Contains Fish'], [490, 32, 60, 13], 27, 8, [0, 1, 4, 8, 10], 'Nice light broth. I’d have it again after training.'),
  },
  'pasir-laba': {
    breakfast: makeDish('Vegetarian Bee Hoon', 'Rice vermicelli with cabbage, carrots and braised tofu.', ['Vegetarian', 'Contains Soy'], [410, 14, 65, 11], 24, 6, [0, 0, 3, 10, 10], 'Good portion and plenty of vegetables.'),
    lunch: makeDish('Nasi Lemak', 'Coconut rice with grilled chicken, egg, ikan bilis and sambal.', ['High Protein', 'Egg · Fish'], [690, 35, 72, 29], 40, 8, [0, 1, 2, 11, 19], 'The sambal went really well with the coconut rice.'),
    dinner: makeDish('Chicken Soto', 'Turmeric chicken broth with rice cakes, bean sprouts and herbs.', ['High Protein', 'Contains Soy'], [510, 30, 66, 14], 25, 9, [0, 2, 4, 8, 10], 'Fragrant broth, and the rice cakes held up nicely.'),
  },
  bedok: {
    breakfast: makeDish('Potato Curry Prata', 'Griddled prata with potato curry and fresh cucumber.', ['Vegetarian', 'Wheat · Milk'], [515, 11, 74, 20], 31, 8, [1, 0, 3, 9, 15], 'The edges of the prata were nicely crisp.'),
    lunch: makeDish('Mee Rebus', 'Yellow noodles with sweet potato gravy, tofu, egg and lime.', ['Vegetarian', 'Egg · Wheat · Soy'], [570, 22, 78, 19], 30, 9, [0, 2, 3, 11, 12], 'A squeeze of lime balanced the sweet gravy.'),
    dinner: makeDish('Ayam Masak Merah', 'Chicken in tomato chilli sauce with steamed rice and greens.', ['High Protein', 'Contains Soy'], [640, 36, 74, 22], 34, 8, [0, 1, 3, 9, 17], 'The tomato chilli sauce was my favourite part.'),
  },
};

export function mealStats(dish, feedback = {}) {
  const total = dish.yes + dish.no + Number(Boolean(feedback.vote));
  const yes = dish.yes + Number(feedback.vote === 'yes');
  const ratings = dish.stars.map((count, index) => count + Number(feedback.rating === index + 1));
  const count = ratings.reduce((sum, value) => sum + value, 0);
  const points = ratings.reduce((sum, value, index) => sum + value * (index + 1), 0);

  return { total, yes, count, points, approval: Math.round(yes / total * 100), average: points / count };
}
