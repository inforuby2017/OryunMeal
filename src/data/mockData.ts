/**
 * Mock school meal data for Olyun Middle School
 */
import { getWeekDates, formatDateKey, formatKoreanDate, getKoreanDayOfWeek } from "../utils/dateUtils";

export interface MealItem {
  id: string;
  name: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  category: "rice" | "soup" | "side" | "dessert";
  allergen?: string;
  nutritionInfo?: string;
}

export interface MealData {
  id: string; // "dateKey-mealType"
  schoolName: string;
  date: Date;
  dateKey: string; // YYYYMMDD
  dayOfWeek: string; // "월", "화", "수", "목", "금"
  mealType: "중식" | "석식";
  title: string;
  dishes: string[];
  totalCalories: number;
  nutrition: {
    kcal: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  allergens: string[];
  proteinGoal: number; // e.g. 85 for 85%
  detailedItems?: MealItem[]; // detailed food items for nutrition calculation
}

/**
 * Generates dynamic school meal mock data for the week of referenceDate
 */
export function generateMealsForWeek(referenceDate: Date): MealData[] {
  const weekDates = getWeekDates(referenceDate);
  const schoolName = "오륜중학교";

  // Detailed templates to construct rich foods and calculate nutrition in Screen 3
  const mealTemplates: {
    [dayIndex: number]: {
      lunch: {
        title: string;
        dishes: string[];
        totalCalories: number;
        nutrition: { kcal: number; protein: number; carbs: number; fat: number };
        allergens: string[];
        proteinGoal: number;
        detailed: MealItem[];
      };
      dinner: {
        title: string;
        dishes: string[];
        totalCalories: number;
        nutrition: { kcal: number; protein: number; carbs: number; fat: number };
        allergens: string[];
        proteinGoal: number;
        detailed: MealItem[];
      };
    };
  } = {
    0: {
      // Monday
      lunch: {
        title: "수제찹스테이크 정식",
        dishes: ["발아현미밥", "쇠고기미역국", "수제찹스테이크", "시금치나물무침", "배추김치", "방울토마토"],
        totalCalories: 820,
        nutrition: { kcal: 820, protein: 34, carbs: 115, fat: 24 },
        allergens: ["대두", "밀", "쇠고기", "토마토"],
        proteinGoal: 78,
        detailed: [
          { id: "mon-l-1", name: "발아현미밥", calories: 310, carbs: 64, protein: 6, fat: 1, category: "rice" },
          { id: "mon-l-2", name: "쇠고기미역국", calories: 120, carbs: 8, protein: 12, fat: 4, category: "soup", allergen: "쇠고기" },
          { id: "mon-l-3", name: "수제찹스테이크", calories: 280, carbs: 12, protein: 14, fat: 17, category: "side", allergen: "대두, 밀, 쇠고기" },
          { id: "mon-l-4", name: "시금치나물무침", calories: 45, carbs: 3, protein: 2, fat: 2, category: "side" },
          { id: "mon-l-5", name: "배추김치", calories: 25, carbs: 4, protein: 0, fat: 0, category: "side" },
          { id: "mon-l-6", name: "방울토마토", calories: 40, carbs: 24, protein: 0, fat: 0, category: "dessert", allergen: "토마토" },
        ],
      },
      dinner: {
        title: "김치볶음밥 & 눈꽃지피만두",
        dishes: ["스팸김치볶음밥", "맑은계란국", "눈꽃지피만두", "단무지무침", "요구르트"],
        totalCalories: 710,
        nutrition: { kcal: 710, protein: 22, carbs: 98, fat: 26 },
        allergens: ["난류", "대두", "밀", "돼지고기", "우유"],
        proteinGoal: 55,
        detailed: [
          { id: "mon-d-1", name: "스팸김치볶음밥", calories: 410, carbs: 70, protein: 12, fat: 10, category: "rice", allergen: "돼지고기" },
          { id: "mon-d-2", name: "맑은계란국", calories: 60, carbs: 2, protein: 5, fat: 3, category: "soup", allergen: "난류" },
          { id: "mon-d-3", name: "눈꽃지피만두", calories: 180, carbs: 20, protein: 5, fat: 12, category: "side", allergen: "밀, 대두, 돼지고기" },
          { id: "mon-d-4", name: "단무지무침", calories: 20, carbs: 4, protein: 0, fat: 0, category: "side" },
          { id: "mon-d-5", name: "요구르트", calories: 40, carbs: 2, protein: 0, fat: 1, category: "dessert", allergen: "우유" },
        ],
      },
    },
    1: {
      // Tuesday
      lunch: {
        title: "안동찜닭 영양밥",
        dishes: ["기장밥", "참치호박찌개", "안동찜닭", "청포묵무침", "총각김치", "아침에주스"],
        totalCalories: 810,
        nutrition: { kcal: 810, protein: 30, carbs: 120, fat: 22 },
        allergens: ["대두", "밀", "닭고기"],
        proteinGoal: 72,
        detailed: [
          { id: "tue-l-1", name: "기장밥", calories: 300, carbs: 62, protein: 5, fat: 1, category: "rice" },
          { id: "tue-l-2", name: "참치호박찌개", calories: 150, carbs: 9, protein: 11, fat: 6, category: "soup" },
          { id: "tue-l-3", name: "안동찜닭", calories: 240, carbs: 15, protein: 14, fat: 13, category: "side", allergen: "대두, 밀, 닭고기" },
          { id: "tue-l-4", name: "청포묵무침", calories: 50, carbs: 10, protein: 0, fat: 2, category: "side" },
          { id: "tue-l-5", name: "총각김치", calories: 20, carbs: 4, protein: 0, fat: 0, category: "side" },
          { id: "tue-l-6", name: "아침에주스", calories: 50, carbs: 20, protein: 0, fat: 0, category: "dessert" },
        ],
      },
      dinner: {
        title: "꼬치어묵우동 & 새우튀김",
        dishes: ["꼬치어묵우동", "추억의도시락밥", "바삭새우튀김", "포기김치", "오렌지주스"],
        totalCalories: 730,
        nutrition: { kcal: 730, protein: 24, carbs: 105, fat: 23 },
        allergens: ["새우", "밀", "대두", "토마토"],
        proteinGoal: 62,
        detailed: [
          { id: "tue-d-1", name: "꼬치어묵우동", calories: 380, carbs: 65, protein: 11, fat: 7, category: "rice", allergen: "밀, 대두" },
          { id: "tue-d-2", name: "추억의도시락밥", calories: 150, carbs: 25, protein: 5, fat: 3, category: "rice" },
          { id: "tue-d-3", name: "바삭새우튀김", calories: 140, carbs: 11, protein: 8, fat: 13, category: "side", allergen: "새우, 밀" },
          { id: "tue-d-4", name: "포기김치", calories: 20, carbs: 4, protein: 0, fat: 0, category: "side" },
          { id: "tue-d-5", name: "오렌지주스", calories: 40, carbs: 0, protein: 0, fat: 0, category: "dessert" },
        ],
      },
    },
    2: {
      // Wednesday
      lunch: {
        title: "중화풍 해물짜장면 정식",
        dishes: ["짜장면", "쌀밥(초소)", "바삭꿔바로우탕수육", "단무지", "배추김치", "싱싱메론"],
        totalCalories: 890,
        nutrition: { kcal: 890, protein: 28, carbs: 135, fat: 28 },
        allergens: ["밀", "돼지고기", "대두", "조개류"],
        proteinGoal: 65,
        detailed: [
          { id: "wed-l-1", name: "짜장면", calories: 490, carbs: 80, protein: 12, fat: 12, category: "rice", allergen: "밀, 대두" },
          { id: "wed-l-2", name: "쌀밥(초소)", calories: 100, carbs: 22, protein: 2, fat: 0, category: "rice" },
          { id: "wed-l-3", name: "바삭꿔바로우탕수육", calories: 230, carbs: 13, protein: 14, fat: 16, category: "side", allergen: "돼지고기" },
          { id: "wed-l-4", name: "단무지", calories: 15, carbs: 3, protein: 0, fat: 0, category: "side" },
          { id: "wed-l-5", name: "배추김치", calories: 20, carbs: 4, protein: 0, fat: 0, category: "side" },
          { id: "wed-l-6", name: "싱싱메론", calories: 35, carbs: 13, protein: 0, fat: 0, category: "dessert" },
        ],
      },
      dinner: {
        title: "한돈 뚝배기 소불고기 덮밥",
        dishes: ["뚝배기소불고기덮밥", "팽이된장찌개", "새콤아삭오이무침", "깍두기", "전통식혜"],
        totalCalories: 690,
        nutrition: { kcal: 690, protein: 26, carbs: 92, fat: 24 },
        allergens: ["쇠고기", "대두", "밀"],
        proteinGoal: 58,
        detailed: [
          { id: "wed-d-1", name: "뚝배기소불고기덮밥", calories: 430, carbs: 70, protein: 16, fat: 10, category: "rice", allergen: "쇠고기, 대두, 밀" },
          { id: "wed-d-2", name: "팽이된장찌개", calories: 90, carbs: 6, protein: 8, fat: 4, category: "soup", allergen: "대두" },
          { id: "wed-d-3", name: "새콤아삭오이무침", calories: 40, carbs: 4, protein: 2, fat: 10, category: "side" },
          { id: "wed-d-4", name: "깍두기", calories: 15, carbs: 3, protein: 0, fat: 0, category: "side" },
          { id: "wed-d-5", name: "전통식혜", calories: 115, carbs: 9, protein: 0, fat: 0, category: "dessert" },
        ],
      },
    },
    3: {
      // Thursday
      lunch: {
        title: "치즈돈까스 정식",
        dishes: ["친환경현미밥", "쇠고기미역국", "치즈돈까스", "매콤돈육강정", "숙주미나리무침", "배추김치"],
        totalCalories: 845,
        nutrition: { kcal: 845, protein: 32, carbs: 110, fat: 25 },
        allergens: ["대두", "밀", "쇠고기", "돼지고기", "우유"],
        proteinGoal: 85,
        detailed: [
          { id: "thu-l-1", name: "친환경현미밥", calories: 300, carbs: 60, protein: 5, fat: 1, category: "rice" },
          { id: "thu-l-2", name: "쇠고기미역국", calories: 130, carbs: 5, protein: 11, fat: 5, category: "soup", allergen: "쇠고기" },
          { id: "thu-l-3", name: "치즈돈까스", calories: 250, carbs: 20, protein: 11, fat: 12, category: "side", allergen: "우유, 밀, 돼지고기" },
          { id: "thu-l-4", name: "매콤돈육강정", calories: 100, carbs: 12, protein: 5, fat: 7, category: "side", allergen: "돼지고기, 대두, 밀" },
          { id: "thu-l-5", name: "숙주미나리무침", calories: 40, carbs: 9, protein: 0, fat: 0, category: "side" },
          { id: "thu-l-6", name: "배추김치", calories: 25, carbs: 4, protein: 0, fat: 0, category: "side" },
        ],
      },
      dinner: {
        title: "참치마요덮밥 정식",
        dishes: ["참치마요덮밥", "유부장국", "매콤떡볶이", "깍두기", "시원한요구르트"],
        totalCalories: 720,
        nutrition: { kcal: 720, protein: 20, carbs: 102, fat: 24 },
        allergens: ["난류", "우유", "대두", "밀"],
        proteinGoal: 60,
        detailed: [
          { id: "thu-d-1", name: "참치마요덮밥", calories: 450, carbs: 65, protein: 12, fat: 14, category: "rice", allergen: "난류, 대두, 밀" },
          { id: "thu-d-2", name: "유부장국", calories: 70, carbs: 5, protein: 4, fat: 3, category: "soup", allergen: "대두" },
          { id: "thu-d-3", name: "매콤떡볶이", calories: 140, carbs: 24, protein: 4, fat: 6, category: "side", allergen: "밀" },
          { id: "thu-d-4", name: "깍두기", calories: 20, carbs: 5, protein: 0, fat: 0, category: "side" },
          { id: "thu-d-5", name: "시원한요구르트", calories: 40, carbs: 3, protein: 0, fat: 1, category: "dessert", allergen: "우유" },
        ],
      },
    },
    4: {
      // Friday
      lunch: {
        title: "수제함박스테이크 & 돈육김치찌개",
        dishes: ["혼합잡곡밥", "돈육김치찌개", "수제함박스테이크", "숙주미나리무침", "깍두기", "콘드레싱"],
        totalCalories: 850,
        nutrition: { kcal: 850, protein: 32, carbs: 110, fat: 25 },
        allergens: ["대두", "돼지고기", "우유", "밀"],
        proteinGoal: 85,
        detailed: [
          { id: "fri-l-1", name: "혼합잡곡밥", calories: 310, carbs: 65, protein: 5, fat: 1, category: "rice" },
          { id: "fri-l-2", name: "돈육김치찌개", calories: 150, carbs: 8, protein: 11, fat: 6, category: "soup", allergen: "돼지고기, 대두" },
          { id: "fri-l-3", name: "수제함박스테이크", calories: 260, carbs: 15, protein: 13, fat: 14, category: "side", allergen: "우유, 밀, 돼지고기, 대두" },
          { id: "fri-l-4", name: "숙주미나리무침", calories: 45, carbs: 9, protein: 3, fat: 4, category: "side" },
          { id: "fri-l-5", name: "깍두기", calories: 20, carbs: 5, protein: 0, fat: 0, category: "side" },
          { id: "fri-l-6", name: "콘드레싱", calories: 65, carbs: 8, protein: 0, fat: 0, category: "dessert" },
        ],
      },
      dinner: {
        title: "마라탕 & 청양꿔바로우",
        dishes: ["얼큰사골마라탕", "흰밥(소)", "바삭청양꿔바로우", "단무지", "망고샤베트"],
        totalCalories: 780,
        nutrition: { kcal: 780, protein: 25, carbs: 108, fat: 27 },
        allergens: ["대두", "밀", "돼지고기", "땅콩"],
        proteinGoal: 67,
        detailed: [
          { id: "fri-d-1", name: "얼큰사골마라탕", calories: 420, carbs: 58, protein: 15, fat: 12, category: "soup", allergen: "대두, 땅콩" },
          { id: "fri-d-2", name: "흰밥(소)", calories: 120, carbs: 26, protein: 2, fat: 0, category: "rice" },
          { id: "fri-d-3", name: "바삭청양꿔바로우", calories: 190, carbs: 14, protein: 8, fat: 15, category: "side", allergen: "돼지고기, 밀" },
          { id: "fri-d-4", name: "단무지", calories: 15, carbs: 2, protein: 0, fat: 0, category: "side" },
          { id: "fri-d-5", name: "망고샤베트", calories: 35, carbs: 8, protein: 0, fat: 0, category: "dessert" },
        ],
      },
    },
  };

  const meals: MealData[] = [];

  // Generate Mon-Fri dynamic meals
  weekDates.forEach((date, index) => {
    const dateKey = formatDateKey(date);
    const dayOfWeek = getKoreanDayOfWeek(date);
    const template = mealTemplates[index];

    if (template) {
      // 1. Lunch
      meals.push({
        id: `${dateKey}-LUNCH`,
        schoolName,
        date,
        dateKey,
        dayOfWeek,
        mealType: "중식",
        title: template.lunch.title,
        dishes: template.lunch.dishes,
        totalCalories: template.lunch.totalCalories,
        nutrition: template.lunch.nutrition,
        allergens: template.lunch.allergens,
        proteinGoal: template.lunch.proteinGoal,
        detailedItems: template.lunch.detailed,
      });

      // 2. Dinner
      meals.push({
        id: `${dateKey}-DINNER`,
        schoolName,
        date,
        dateKey,
        dayOfWeek,
        mealType: "석식",
        title: template.dinner.title,
        dishes: template.dinner.dishes,
        totalCalories: template.dinner.totalCalories,
        nutrition: template.dinner.nutrition,
        allergens: template.dinner.allergens,
        proteinGoal: template.dinner.proteinGoal,
        detailedItems: template.dinner.detailed,
      });
    }
  });

  return meals;
}
