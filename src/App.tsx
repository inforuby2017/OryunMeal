/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Home as HomeIcon, 
  Calendar, 
  Calculator, 
  User, 
  Bell, 
  Heart, 
  Zap, 
  ShieldAlert, 
  ChevronRight, 
  Settings, 
  LogOut, 
  Check, 
  Plus, 
  X, 
  Sparkles,
  Info
} from "lucide-react";

import { 
  getTodayKST, 
  formatKoreanDate, 
  formatDateKey, 
  getWeekDates, 
  isWeekend, 
  getWeekOfMonth, 
  getDefaultSelectedDate, 
  getKoreanDayOfWeek 
} from "./utils/dateUtils";

import { 
  generateMealsForWeek, 
  MealData, 
  MealItem 
} from "./data/mockData";

export default function App() {
  // --- Date Initialization ---
  const todayKST = useMemo(() => getTodayKST(), []);
  const defaultSelectedDate = useMemo(() => getDefaultSelectedDate(todayKST), [todayKST]);
  
  // Weekly meal database built around the default presentation date
  const meals = useMemo(() => generateMealsForWeek(defaultSelectedDate), [defaultSelectedDate]);

  // --- React States ---
  const [currentTab, setCurrentTab] = useState<"home" | "schedule" | "nutrition" | "profile">("home");
  const [selectedDateState, setSelectedDateState] = useState<Date>(defaultSelectedDate);
  const [favoriteMeals, setFavoriteMeals] = useState<Set<string>>(new Set(["thu-l-3"])); // Default favorite
  
  // Profile settings
  const [studentName, setStudentName] = useState("김오륜");
  const [studentClass, setStudentClass] = useState("2학년 3반 15번");
  const [isEditProfile, setIsEditProfile] = useState(false);
  const [allergyAlertEnabled, setAllergyAlertEnabled] = useState(true);
  const [mealAlertEnabled, setMealAlertEnabled] = useState(true);
  const [userAllergies, setUserAllergies] = useState<string[]>(["우유", "땅콩"]);
  const [showAddAllergyModal, setShowAddAllergyModal] = useState(false);
  
  // Notification Toast simulation
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Switch Selected Date inside the Weekly Schedule View or Nutrition View
  const handleDateSelection = (date: Date) => {
    setSelectedDateState(date);
    triggerToast(`${date.getMonth() + 1}월 ${date.getDate()}일 식단이 로드되었습니다.`);
  };

  // Favorite toggle helper
  const toggleFavorite = (mealTitle: string) => {
    const nextFavorites = new Set(favoriteMeals);
    if (nextFavorites.has(mealTitle)) {
      nextFavorites.delete(mealTitle);
      triggerToast(`'${mealTitle}'이(가) 관심 급식에서 해제되었습니다.`);
    } else {
      nextFavorites.add(mealTitle);
      triggerToast(`'${mealTitle}'이(가) 관심 급식으로 추가되었습니다!`);
    }
    setFavoriteMeals(nextFavorites);
  };

  // --- Dynamic Dashboard computations for Home Screen (Tab 1) ---
  const isTodayAWeekend = isWeekend(todayKST);
  
  // Which school date are we representing on the Home Dashboard?
  // Weekend Fallback: Display the nearest upcoming meal day (usually Monday or previous Friday)
  const dashboardDate = useMemo(() => {
    if (isTodayAWeekend) {
      return defaultSelectedDate; // Montag or Freitag
    }
    return todayKST;
  }, [isTodayAWeekend, defaultSelectedDate, todayKST]);

  const dashboardDateKey = useMemo(() => formatDateKey(dashboardDate), [dashboardDate]);

  // Find lunch and dinner for current home dashboard date
  const dashboardLunch = useMemo(() => {
    return meals.find(m => m.dateKey === dashboardDateKey && m.mealType === "중식");
  }, [meals, dashboardDateKey]);

  const dashboardDinner = useMemo(() => {
    return meals.find(m => m.dateKey === dashboardDateKey && m.mealType === "석식");
  }, [meals, dashboardDateKey]);


  // --- Nutrition Calculator states (Tab 3) ---
  // Default to showing calculations for the selectedDateState's Lunch menu
  const calculatorMeal = useMemo(() => {
    const meal = meals.find(m => m.dateKey === formatDateKey(selectedDateState) && m.mealType === "중식");
    return meal || meals[6] || meals[0]; // fallback default
  }, [meals, selectedDateState]);

  // Initialize selected food IDs state mapped to calculator meal's detailed food items
  const [calculatorSelectedIds, setCalculatorSelectedIds] = useState<Set<string>>(
    new Set(["thu-l-1", "thu-l-3", "thu-l-5", "mon-l-1", "mon-l-3", "mon-l-4", "tue-l-1", "tue-l-3", "tue-l-4", "wed-l-1", "wed-l-3", "fri-l-1", "fri-l-3", "fri-l-4"])
  );
  
  const [calculatorFilter, setCalculatorFilter] = useState<"all" | "rice" | "soup" | "side" | "dessert">("all");

  const toggleCalculatorFoodId = (id: string) => {
    const nextSelected = new Set(calculatorSelectedIds);
    if (nextSelected.has(id)) {
      nextSelected.delete(id);
    } else {
      nextSelected.add(id);
    }
    setCalculatorSelectedIds(nextSelected);
  };

  const activeCalculatorItems = useMemo(() => {
    if (!calculatorMeal || !calculatorMeal.detailedItems) return [];
    return calculatorMeal.detailedItems;
  }, [calculatorMeal]);

  // Filter items in the list
  const filteredCalculatorItems = useMemo(() => {
    if (calculatorFilter === "all") return activeCalculatorItems;
    return activeCalculatorItems.filter(item => item.category === calculatorFilter);
  }, [activeCalculatorItems, calculatorFilter]);

  // Dynamically sum active food selections
  const calculatorTotals = useMemo(() => {
    let kcal = 0;
    let carbs = 0;
    let protein = 0;
    let fat = 0;

    activeCalculatorItems.forEach(item => {
      if (calculatorSelectedIds.has(item.id)) {
        kcal += item.calories;
        carbs += item.carbs;
        protein += item.protein;
        fat += item.fat;
      }
    });

    return { kcal, carbs, protein, fat };
  }, [activeCalculatorItems, calculatorSelectedIds]);

  // Guidelines for active teenagers (Recommended Daily Allowance per meal roughly)
  const nutritionalTargets = {
    kcal: 850,
    protein: 65,
    carbs: 280,
    fat: 70
  };

  // --- Allergy Warning helper ---
  // Checks if any of the items in a meal contain allergens listed in the user's profile
  const getProfileAllergenWarnings = (dishes: string[]) => {
    if (!allergyAlertEnabled) return [];
    
    // Check if any element of userAllergies is a substring of any dish word
    const matched: string[] = [];
    userAllergies.forEach(allergy => {
      const isMatched = dishes.some(dish => dish.includes(allergy));
      if (isMatched) {
        matched.push(allergy);
      }
    });
    return matched;
  };

  const handleAddAllergy = (allergy: string) => {
    if (userAllergies.includes(allergy)) {
      triggerToast(`이미 추가된 알레르기입니다.`);
      return;
    }
    setUserAllergies([...userAllergies, allergy]);
    triggerToast(`알레르기 경고 물질로 '${allergy}'이(가) 추가되었습니다.`);
  };

  const handleRemoveAllergy = (allergy: string) => {
    setUserAllergies(userAllergies.filter(a => a !== allergy));
    triggerToast(`알레르기 물질 '${allergy}'이(가) 삭제되었습니다.`);
  };

  // --- Profile logout helper ---
  const handleLogoutSim = () => {
    triggerToast(`로그아웃 처리가 완료되었습니다 (데모 모드).`);
  };

  return (
    <div className="min-h-screen bg-background-cream text-on-surface pb-32 font-sans relative">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-primary text-white border border-on-primary-container px-6 py-3 rounded-full shadow-lg font-medium flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-on-primary-container animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- AppHeader --- */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-surface-card/90 backdrop-blur-xl border-b border-outline-variant/30 px-6 h-16 flex justify-between items-center olive-shadow">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
            오륜
          </div>
          <div>
            <h1 className="text-primary font-bold font-display text-lg tracking-tight">오륜중학교 급식</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Active indicator badges */}
          {allergyAlertEnabled && userAllergies.length > 0 && (
            <div className="flex items-center gap-1 bg-error-container/40 text-error-warm px-2.5 py-1 rounded-full text-xs font-semibold animate-pulse border border-error-container">
              <ShieldAlert className="w-3 h-3" />
              <span>알레르기 필터 작동 중</span>
            </div>
          )}
          
          <button 
            onClick={() => triggerToast("새로운 알림이 없습니다. 급식 알림 시스템이 정상 작동 중입니다.")}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-primary-container/10 transition-all duration-200"
          >
            <Bell className="w-5 h-5 text-on-surface-variant cursor-pointer" />
          </button>
        </div>
      </header>

      {/* Spacing below sticky header */}
      <div className="h-16"></div>

      {/* --- Tab Panel Renderings --- */}
      <main className="max-w-2xl mx-auto px-5 pt-6">
        <AnimatePresence mode="wait">
          
          {/* --- Tab 1: HOME --- */}
          {currentTab === "home" && (
            <motion.div
              key="home-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Dynamic Hero Food Card */}
              {dashboardLunch ? (
                <section className="relative w-full aspect-[4/5] sm:aspect-[16/10] rounded-3xl overflow-hidden shadow-lg group olive-shadow">
                  {/* Food Image Wrapper */}
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                    style={{ 
                      backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuBr-oDNPTgIhnGaD3CerOhDHhnZb99QflX8LJFIQf7yTnn8Xpx5QdVYewEHjjUpYizWvJp-okUzaIoCPR4mTxLNICj97AG4mo0uo7EMBN2I3Bhg4XsDoi8Qs_Dks_ztq-NXi2qJL_CfD9S_3jpuBBkuH7b4lW9jgvSpGWGRJYTb7zrn00u28y4Ikxhi4Wa2fPJKysORbUb-ON9e9KvGh3lIhOkoELnNtWUt5v7i0SJFJztUSNLiQ9ZGtlSztdrrxEnOPbPyq0oniJk')` 
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"></div>
                  </div>
                  
                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                    <span className="bg-primary/95 text-white backdrop-blur-md px-3.5 py-1.5 rounded-full font-semibold text-xs tracking-wide uppercase olive-shadow">
                      오늘의 추천 급식
                    </span>
                    {isTodayAWeekend && (
                      <span className="bg-amber-500 text-white font-semibold text-xs px-3 py-1.5 rounded-full border border-amber-300 flex items-center gap-1 shadow animate-bounce">
                        <Calendar className="w-3 h-3" />
                        <span>다음 급식일 ({getKoreanDayOfWeek(dashboardDate)}요일)</span>
                      </span>
                    )}
                  </div>

                  {/* Absolute Bottom Contents */}
                  <div className="absolute bottom-6 left-6 right-6 text-white z-10">
                    <p className="font-medium text-xs sm:text-sm text-white/85 mb-1.5 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-secondary-container" />
                      <span>{formatKoreanDate(dashboardDate)}</span>
                      {isTodayAWeekend && <span className="text-yellow-300 font-bold">(주말 휴무)</span>}
                    </p>
                    
                    <div className="flex justify-between items-end">
                      <div>
                        {/* Title of Lunch meal */}
                        <h2 className="font-display font-medium text-2xl sm:text-3xl leading-snug tracking-tight text-white mb-2 shadow-sm">
                          {dashboardLunch.title}
                        </h2>
                        
                        {/* Calories info */}
                        <span className="inline-flex items-center gap-1 text-primary-fixed bg-white/20 backdrop-blur-md px-3.5 py-1 rounded-full border border-white/20">
                          <Zap className="w-4 h-4 text-on-primary-container fill-on-primary-container" />
                          <span className="text-xs font-bold">{dashboardLunch.totalCalories} kcal</span>
                        </span>
                      </div>
                      
                      <button 
                        onClick={() => toggleFavorite(dashboardLunch.title)}
                        className="w-12 h-12 bg-white/25 hover:bg-white/40 active:scale-95 text-white backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 transition-all duration-200"
                      >
                        <Heart className={`w-6 h-6 transition-colors ${favoriteMeals.has(dashboardLunch.title) ? 'text-rose-500 fill-rose-500' : 'text-white'}`} />
                      </button>
                    </div>
                  </div>
                </section>
              ) : (
                <div className="p-10 text-center bg-white rounded-3xl olive-shadow text-on-surface-variant font-medium">
                  식단 데이터를 불러오지 못했습니다. KST 오늘 날짜를 확인해 주세요.
                </div>
              )}

              {/* Today's Calories Summary Grid */}
              <section className="grid grid-cols-2 gap-4">
                {/* LUNCH CARD CALORIES SUMMARY */}
                <div className="bg-surface-container-low p-5 rounded-2xl flex flex-col gap-3 border border-outline-variant/30 shadow-sm">
                  <div className="flex items-center justify-between text-primary font-semibold">
                    <span className="text-sm">오늘의 중식</span>
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-on-surface tracking-tight">
                      {dashboardLunch?.totalCalories || 0}{" "}
                      <span className="text-xs font-normal text-on-surface-variant">kcal</span>
                    </h3>
                  </div>
                  {/* Simple Progress Bar */}
                  <div className="w-full bg-outline-variant/30 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-primary h-full rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min(100, ((dashboardLunch?.totalCalories || 0) / nutritionalTargets.kcal) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* DINNER CARD CALORIES SUMMARY */}
                <div className="bg-surface-container-low p-5 rounded-2xl flex flex-col gap-3 border border-outline-variant/30 shadow-sm">
                  <div className="flex items-center justify-between text-secondary font-semibold">
                    <span className="text-sm">오늘의 석식</span>
                    <span className="text-xs opacity-75">🌙</span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-on-surface tracking-tight">
                      {dashboardDinner?.totalCalories || 0}{" "}
                      <span className="text-xs font-normal text-on-surface-variant">kcal</span>
                    </h3>
                  </div>
                  {/* Simple Progress Bar */}
                  <div className="w-full bg-outline-variant/30 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-secondary h-full rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min(100, ((dashboardDinner?.totalCalories || 0) / nutritionalTargets.kcal) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </section>

              {/* LUNCH DETAIL FIELD */}
              {dashboardLunch && (
                <article className="bg-white p-6 rounded-3xl olive-shadow border border-outline-variant/20 space-y-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-8 -mt-8 pointer-events-none"></div>
                  
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-2">
                      <span className="bg-primary-container/10 text-primary px-3 py-1 rounded-full font-semibold text-xs border border-primary-container/20">
                        중식
                      </span>
                      <h3 className="font-bold text-on-surface text-lg">점심 식단 리스트</h3>
                    </div>
                    <span className="text-on-surface-variant text-sm font-semibold">{dashboardLunch.totalCalories} kcal</span>
                  </div>

                  {/* List of foods */}
                  <div className="flex flex-wrap gap-2 py-1">
                    {dashboardLunch.dishes.map((dish, i) => {
                      const allergyMatched = getProfileAllergenWarnings([dish]).length > 0;
                      return (
                        <span 
                          key={i} 
                          className={`px-4 py-2 rounded-2xl font-medium text-sm transition-all flex items-center gap-1.5 ${
                            allergyMatched 
                              ? 'bg-rose-50 text-rose-700 border border-rose-200 line-through decoration-rose-400 font-semibold' 
                              : 'bg-surface-container-high text-on-surface border border-transparent hover:border-outline-variant'
                          }`}
                        >
                          {dish}
                          {allergyMatched && (
                            <span className="inline-block w-2 h-2 bg-rose-500 rounded-full animate-ping" />
                          )}
                        </span>
                      );
                    })}
                  </div>

                  {/* Allergens Warn Info */}
                  <div className="pt-3 border-t border-outline-variant/20 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-on-surface-variant font-medium">원재료 알레르기 유발 정보</span>
                      {getProfileAllergenWarnings(dashboardLunch.dishes).length > 0 && (
                        <span className="text-[11px] text-rose-600 font-bold flex items-center gap-0.5">
                          <ShieldAlert className="w-3 h-3 text-rose-500" />
                          내 알레르기 감지됨!!
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {dashboardLunch.allergens.map((allergy, i) => {
                        const isProfileAllergy = userAllergies.includes(allergy);
                        return (
                          <span 
                            key={i} 
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition-colors ${
                              isProfileAllergy 
                                ? 'bg-rose-100 text-rose-700 border-rose-300 text-xs' 
                                : 'bg-outline-variant/30 text-on-surface-variant border-transparent'
                            }`}
                          >
                            {allergy}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </article>
              )}

              {/* DINNER DETAIL FIELD */}
              {dashboardDinner && (
                <article className="bg-white p-6 rounded-3xl olive-shadow border border-outline-variant/20 space-y-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-secondary/5 rounded-full -mr-8 -mt-8 pointer-events-none"></div>
                  
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-2">
                      <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full font-semibold text-xs border border-secondary-container/35">
                        석식
                      </span>
                      <h3 className="font-bold text-on-surface text-lg">저녁 식단 리스트</h3>
                    </div>
                    <span className="text-on-surface-variant text-sm font-semibold">{dashboardDinner.totalCalories} kcal</span>
                  </div>

                  {/* List of foods */}
                  <div className="flex flex-wrap gap-2 py-1">
                    {dashboardDinner.dishes.map((dish, i) => {
                      const allergyMatched = getProfileAllergenWarnings([dish]).length > 0;
                      return (
                        <span 
                          key={i} 
                          className={`px-4 py-2 rounded-2xl font-medium text-sm transition-all flex items-center gap-1.5 ${
                            allergyMatched 
                              ? 'bg-rose-50 text-rose-700 border border-rose-200 line-through decoration-rose-400 font-semibold' 
                              : 'bg-surface-container-high text-on-surface border border-transparent hover:border-outline-variant'
                          }`}
                        >
                          {dish}
                        </span>
                      );
                    })}
                  </div>

                  {/* Allergens Warn Info */}
                  <div className="pt-3 border-t border-outline-variant/20 flex flex-col gap-2">
                    <span className="text-xs text-on-surface-variant font-medium">원재료 알레르기 유발 정보</span>
                    <div className="flex flex-wrap gap-1.5">
                      {dashboardDinner.allergens.map((allergy, i) => {
                        const isProfileAllergy = userAllergies.includes(allergy);
                        return (
                          <span 
                            key={i} 
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition-colors ${
                              isProfileAllergy 
                                ? 'bg-rose-100 text-rose-700 border-rose-300 text-xs shadow-sm shadow-rose-100' 
                                : 'bg-outline-variant/30 text-on-surface-variant border-transparent'
                            }`}
                          >
                            {allergy}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </article>
              )}

              {/* Bottom Information Notice */}
              <section className="bg-primary/5 p-5 rounded-2xl border border-primary/10 mb-8 flex gap-3">
                <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-primary text-sm">영양 성분 안내</h4>
                  <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed font-medium">
                    학생들의 균형 잡힌 영양 섭취를 위해 매일 신선한 재료로 수립된 식단입니다. 
                    등록된 개인 알레르기 물질은 식단 내에서 취소선 및 강조 표시가 적용됩니다.
                  </p>
                </div>
              </section>
            </motion.div>
          )}

          {/* --- Tab 2: WEEKLY SCHEDULE --- */}
          {currentTab === "schedule" && (
            <motion.div
              key="schedule-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Screen Section Header */}
              <section className="flex justify-between items-end">
                <div>
                  <p className="text-primary font-semibold text-xs tracking-wide uppercase mb-1">오륜중학교 영양 정보실</p>
                  <h2 className="font-display font-bold text-2xl tracking-tight text-on-surface">
                    {getWeekOfMonth(selectedDateState)}
                  </h2>
                </div>
                
                <span className="text-xs font-semibold bg-surface-container-high border border-outline-variant text-on-surface-variant px-3 py-1.5 rounded-full flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>주간 식단표</span>
                </span>
              </section>

              {/* Dynamic Interactive Horizontal Date Buttons */}
              <nav className="flex gap-2 pb-2 overflow-x-auto scrollbar-hide">
                {getWeekDates(selectedDateState).map((date, index) => {
                  const isSelected = formatDateKey(date) === formatDateKey(selectedDateState);
                  const isRealToday = formatDateKey(date) === formatDateKey(todayKST);
                  const weekdayStr = getKoreanDayOfWeek(date);
                  const dayNum = date.getDate();

                  return (
                    <button
                      key={index}
                      onClick={() => handleDateSelection(date)}
                      className={`flex-1 flex-shrink-0 min-w-[70px] flex flex-col items-center justify-center py-4 rounded-2xl active:scale-95 transition-all text-center relative overflow-hidden border ${
                        isSelected 
                          ? 'bg-primary text-white border-primary shadow-md shadow-primary/20 scale-[1.02]' 
                          : 'bg-white text-on-surface border-outline-variant/30 hover:border-primary/30 olive-shadow'
                      }`}
                    >
                      {/* Active indicator bar */}
                      {isRealToday && (
                        <span className={`absolute top-1.5 w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-primary animate-ping'}`} />
                      )}
                      <span className={`text-[11px] font-bold ${isSelected ? 'text-white/80' : 'text-on-surface-variant'} mb-1`}>
                        {weekdayStr}
                      </span>
                      <span className="text-xl font-bold font-display leading-none">
                        {dayNum}
                      </span>
                    </button>
                  );
                })}
              </nav>

              {/* Active Day Selected Details */}
              <div className="space-y-4">
                {meals.filter(m => m.dateKey === formatDateKey(selectedDateState)).map((meal) => {
                  const isLunch = meal.mealType === "중식";
                  const isLiked = favoriteMeals.has(meal.title);
                  
                  return (
                    <article 
                      key={meal.id}
                      className="bg-white rounded-3xl p-6 shadow-md olive-shadow border border-outline-variant/10 relative overflow-hidden group"
                    >
                      <div className={`absolute top-0 left-0 w-1.5 h-full ${isLunch ? 'bg-primary' : 'bg-secondary'}`}></div>
                      
                      {/* Card internal header */}
                      <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-2">
                          <span className={`px-3 py-1 font-semibold text-xs rounded-full border ${
                            isLunch 
                              ? 'bg-secondary-container text-on-secondary-container border-secondary-container/30' 
                              : 'bg-tertiary-container/20 text-tertiary border-tertiary-container/30'
                          }`}>
                            {meal.mealType}
                          </span>
                          <span className="text-xs font-semibold text-on-surface-variant flex items-center gap-1">
                            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span>{meal.totalCalories} kcal</span>
                          </span>
                        </div>
                        
                        <button 
                          onClick={() => toggleFavorite(meal.title)}
                          className="w-8 h-8 rounded-full border border-outline-variant/30 flex items-center justify-center hover:bg-rose-50 hover:border-rose-300 transition-colors"
                        >
                          <Heart className={`w-4 h-4 ${isLiked ? 'text-rose-500 fill-rose-500' : 'text-on-surface-variant'}`} />
                        </button>
                      </div>

                      {/* Main Title / string of foods */}
                      <h3 className="font-bold text-on-surface text-lg leading-relaxed mb-4">
                        {meal.title}
                      </h3>

                      {/* Small list of dishes inside this text menu */}
                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {meal.dishes.map((dish, i) => (
                          <span key={i} className="text-xs bg-surface-container/50 text-on-surface px-2.5 py-1 rounded-lg border border-outline-variant/10">
                            {dish}
                          </span>
                        ))}
                      </div>

                      {/* Allergens badges list */}
                      <div className="flex flex-wrap gap-1.5 mb-5 pt-3 border-t border-outline-variant/10">
                        {meal.allergens.map((allergy, i) => (
                          <span key={i} className="px-2 py-0.5 bg-surface-container text-on-surface-variant text-[11px] font-bold rounded border border-outline-variant/30">
                            {allergy}
                          </span>
                        ))}
                      </div>

                      {/* Protein indicator chart */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-xs text-on-surface-variant font-semibold">
                          <span>단백질 영양 기준치 달성도 (RDA)</span>
                          <span className={`${isLunch ? 'text-primary' : 'text-secondary'} font-bold`}>{meal.proteinGoal}%</span>
                        </div>
                        <div className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ease-out ${isLunch ? 'bg-primary' : 'bg-secondary'}`}
                            style={{ width: `${meal.proteinGoal}%` }}
                          ></div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Dynamic Health Advice card depending on selected menu */}
              <section className="p-5 bg-primary-container/5 rounded-2xl border border-primary-container/10 flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl border border-primary-container/10 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Sparkles className="w-6 h-6 text-primary animate-pulse" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-on-surface">오늘의 건강 팁</h4>
                  <p className="text-xs sm:text-sm text-on-surface-variant font-medium mt-0.5 leading-relaxed">
                    {selectedDateState.getDay() === 4 ? (
                      "함박스테이크의 동물성 단백질은 성장기 소화 흡수율이 높아 근육 발달에 매우 필수적입니다!"
                    ) : selectedDateState.getDay() === 3 ? (
                      "치즈돈까스의 칼슘은 우유의 원액 그대로 가열 농축하여 뼈 건강과 성장에 최고입니다."
                    ) : (
                      "식단에 포함된 통곡물 밥류는 혈당을 서서히 조절해주며 하루 공부 에너지를 가득 불어넣어 줍니다."
                    )}
                  </p>
                </div>
              </section>
            </motion.div>
          )}

          {/* --- Tab 3: NUTRITION CALCULATOR --- */}
          {currentTab === "nutrition" && (
            <motion.div
              key="nutrition-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Selected totals bar */}
              <section className="bg-white rounded-3xl p-6 border border-outline-variant/20 shadow-md olive-shadow relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-12 -mt-12 pointer-events-none"></div>
                
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="text-xs font-bold text-on-surface-variant bg-surface-container-high px-3 py-1 rounded-full border border-outline-variant/20 uppercase tracking-wider">
                      오늘의 식단 리포트 ({getKoreanDayOfWeek(selectedDateState)}요일)
                    </span>
                    <h2 className="text-xl font-bold font-display text-on-surface mt-2.5">
                      오늘의 선택 영양 실시간 계산
                    </h2>
                  </div>
                  
                  <div className="text-right">
                    <span className="text-3xl font-display font-semibold text-primary block leading-none">
                      {calculatorTotals.kcal} <span className="text-xs font-normal text-on-surface-variant">kcal</span>
                    </span>
                    <span className="text-[10px] text-on-surface-variant block mt-1">권장량 기준비율</span>
                  </div>
                </div>

                <div className="space-y-4 pt-3 border-t border-outline-variant/10">
                  {/* Protein tracking indicator */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-on-surface-variant">단백질 (Protein)</span>
                      <span className="text-on-surface">{calculatorTotals.protein}g / {nutritionalTargets.protein}g</span>
                    </div>
                    <div className="h-3 bg-surface-container-high rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full transition-all duration-500 ease-out" 
                        style={{ width: `${Math.min(100, (calculatorTotals.protein / nutritionalTargets.protein) * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Carbs tracking indicator */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-on-surface-variant">탄수화물 (Carbs)</span>
                      <span className="text-on-surface">{calculatorTotals.carbs}g / {nutritionalTargets.carbs}g</span>
                    </div>
                    <div className="h-3 bg-surface-container-high rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-tertiary rounded-full transition-all duration-500 ease-out" 
                        style={{ width: `${Math.min(100, (calculatorTotals.carbs / nutritionalTargets.carbs) * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Fat tracking indicator */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-on-surface-variant">지방 (Fat)</span>
                      <span className="text-on-surface">{calculatorTotals.fat}g / {nutritionalTargets.fat}g</span>
                    </div>
                    <div className="h-3 bg-surface-container-high rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-secondary rounded-full transition-all duration-500 ease-out" 
                        style={{ width: `${Math.min(100, (calculatorTotals.fat / nutritionalTargets.fat) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Dynamic Category Chips Scroll Menu */}
              <section className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
                {[
                  { key: "all", label: "전체" },
                  { key: "rice", label: "밥류" },
                  { key: "soup", label: "국/찌개" },
                  { key: "side", label: "반찬" },
                  { key: "dessert", label: "디저트" }
                ].map((chip) => {
                  const isActive = calculatorFilter === chip.key;
                  return (
                    <button
                      key={chip.key}
                      onClick={() => setCalculatorFilter(chip.key as any)}
                      className={`flex-shrink-0 px-5 py-2 rounded-full font-bold text-xs sm:text-sm active:scale-95 transition-all outline-none ${
                        isActive 
                          ? 'bg-primary text-white shadow-md shadow-primary/15' 
                          : 'bg-surface-container-high text-on-surface-variant hover:bg-outline-variant/30'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </section>

              {/* Checkbox selector cards list */}
              <section className="grid grid-cols-1 gap-3">
                {filteredCalculatorItems.map((item) => {
                  const isSelected = calculatorSelectedIds.has(item.id);
                  const isUserAllergic = item.allergen && userAllergies.some(a => item.allergen?.includes(a));
                  
                  return (
                    <div
                      key={item.id}
                      onClick={() => toggleCalculatorFoodId(item.id)}
                      className={`group relative flex items-center justify-between p-5 bg-white rounded-2xl cursor-pointer border-2 transition-all duration-200 shadow-sm ${
                        isSelected 
                          ? 'border-primary shadow-md shadow-primary/5' 
                          : 'border-outline-variant/30 hover:border-primary/45'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                          isSelected ? 'bg-primary/10 text-primary' : 'bg-surface-container-high text-on-surface-variant'
                        }`}>
                          {item.category === "rice" ? (
                            <span className="text-lg">🍚</span>
                          ) : item.category === "soup" ? (
                            <span className="text-lg">🍲</span>
                          ) : item.category === "side" ? (
                            <span className="text-lg font-bold">🍗</span>
                          ) : (
                            <span className="text-lg">🍇</span>
                          )}
                        </div>
                        
                        <div>
                          <h3 className="font-bold text-on-surface select-none group-hover:text-primary transition-colors flex items-center gap-2">
                            <span>{item.name}</span>
                            {isUserAllergic && (
                              <span className="text-[10px] bg-rose-50 text-rose-600 px-2 py-0.5 rounded border border-rose-200">
                                경고
                              </span>
                            )}
                          </h3>
                          <div className="flex items-center gap-2 mt-0.5 text-xs text-on-surface-variant">
                            <span>{item.calories} kcal</span>
                            <span className="w-1 h-1 bg-outline-variant rounded-full"></span>
                            <span>탄 {item.carbs}g • 단 {item.protein}g • 지 {item.fat}g</span>
                          </div>
                        </div>
                      </div>

                      {/* Pill checkbox circle indicator */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                        isSelected ? 'bg-primary text-white scale-110' : 'border-2 border-outline-variant/50'
                      }`}>
                        {isSelected && <Check className="w-4 h-4" />}
                      </div>
                    </div>
                  );
                })}
              </section>

              {/* Lower computation save button */}
              <div className="pt-2">
                <button 
                  onClick={() => triggerToast("계산 결과 분석 데이터가 기기에 성공적으로 동기화 저장되었습니다.")}
                  className="w-full h-14 bg-primary text-white font-bold text-base rounded-2xl shadow-lg shadow-primary/20 hover:opacity-95 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5 text-on-primary-container fill-on-primary-container" />
                  <span>오늘의 계산 결과 저장하기</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* --- Tab 4: USER PROFILE --- */}
          {currentTab === "profile" && (
            <motion.div
              key="profile-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Dynamic Portrait Profile Card */}
              <section className="bg-gradient-to-br from-white to-primary/5 p-6 rounded-3xl border border-outline-variant/20 relative shadow-sm overflow-hidden flex flex-col md:flex-row items-center justify-between gap-5">
                <div className="flex items-center gap-5 relative z-10 w-full sm:w-auto">
                  <div className="relative flex-shrink-0">
                    <img 
                      className="w-20 h-20 rounded-full border-4 border-white shadow-md object-cover" 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBLdC9teldBExfIZmNRiq6gXiCiRgTrLlTHv2GMDgEOoEL3vqgTwMmUQ4tgj2a_E-ONVe_t26F1LjQLYojMyEcCXvKCuqJNy2VfXEPKot6BsITsnvqP8hnd4J6ci9aU3GXcYx-aoMCukTjGDb8tf89dAq02zN6__4C822h96MO44dq3VhaVwZ22XFCeoTCEcygZZdJqVI34sxJE-LOVgSAWvNJDg2LSkdbFXi-qpKaiBdH6kKWrHscqoE21I_nyX0Eb21479OufNJQ"
                      alt="김오륜 프로필 아바타"
                    />
                    <button 
                      onClick={() => setIsEditProfile(!isEditProfile)}
                      className="absolute bottom-0 right-0 bg-primary text-white p-1.5 rounded-full shadow-md active:scale-90 hover:bg-primary-container transition-transform"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  
                  <div className="flex-1">
                    {isEditProfile ? (
                      <div className="space-y-1.5 w-full">
                        <input 
                          type="text" 
                          value={studentName} 
                          onChange={(e) => setStudentName(e.target.value)}
                          className="px-2 py-1 bg-white border border-outline-variant rounded-md text-sm font-bold w-full"
                          placeholder="학생 이름"
                        />
                        <input 
                          type="text" 
                          value={studentClass} 
                          onChange={(e) => setStudentClass(e.target.value)}
                          className="px-2 py-1 bg-white border border-outline-variant rounded-md text-xs w-full"
                          placeholder="학급 번호"
                        />
                      </div>
                    ) : (
                      <>
                        <h2 className="font-display font-bold text-xl text-on-surface">{studentName}</h2>
                        <p className="text-xs text-on-surface-variant font-semibold mt-1">{studentClass}</p>
                      </>
                    )}
                  </div>
                </div>

                {isEditProfile && (
                  <button 
                    onClick={() => {
                      setIsEditProfile(false);
                      triggerToast("프로필 수정사항이 성공적으로 보존되었습니다.");
                    }}
                    className="w-full sm:w-auto px-4 py-1.5 bg-primary text-white hover:bg-primary-container text-xs font-semibold rounded-full shadow-sm"
                  >
                    완료
                  </button>
                )}

                {/* Decorative eco leaf element */}
                <div className="absolute -right-6 -bottom-6 opacity-[0.03] rotate-12 pointer-events-none">
                  <span className="text-[120px]">🌱</span>
                </div>
              </section>

              {/* Profile Config Settings Details */}
              <section className="space-y-4">
                
                {/* Allergy warning profiles list */}
                <div className="bg-white p-6 rounded-3xl border border-outline-variant/10 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <ShieldAlert className="w-5 h-5 text-primary" />
                      <span className="font-bold text-sm sm:text-base text-on-surface">알레르기 경고 알림</span>
                    </div>
                    
                    {/* IOS inspired toggle slider */}
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={allergyAlertEnabled} 
                        onChange={() => {
                          setAllergyAlertEnabled(!allergyAlertEnabled);
                          triggerToast(allergyAlertEnabled ? "알레르기 탐지 및 취소선 강조 필터가 꺼졌습니다." : "알레르기 자동 감지 필터가 가동되었습니다.");
                        }}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>

                  {/* Badges containing allergy listings */}
                  {allergyAlertEnabled && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {userAllergies.map((allergy, i) => (
                        <span 
                          key={i} 
                          className="px-3 py-1.5 bg-secondary-container text-on-secondary-container rounded-full font-bold text-xs flex items-center gap-1.5 border border-secondary-container/30"
                        >
                          <span>{allergy}</span>
                          <button 
                            onClick={() => handleRemoveAllergy(allergy)}
                            className="bg-on-secondary-container/10 hover:bg-on-secondary-container/20 rounded-full p-0.5 text-on-secondary-container"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}

                      {/* Trigger custom allergen add block popup */}
                      <button 
                        onClick={() => setShowAddAllergyModal(true)}
                        className="px-4 py-1.5 border border-dashed border-outline text-on-surface-variant rounded-full text-xs font-semibold flex items-center gap-1 hover:bg-primary-container/10 hover:border-primary transition-all active:scale-95 duration-200"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>추가</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Daily Meal Notification card configuration */}
                <div className="bg-white p-6 rounded-3xl border border-outline-variant/10 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">🔔</span>
                        <span className="font-bold text-sm sm:text-base text-on-surface">일일 급식 신호 배달</span>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-1.5 ml-8">매일 아침 8시에 오늘의 식단 메뉴 알림</p>
                    </div>
                    
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={mealAlertEnabled} 
                        onChange={() => {
                          setMealAlertEnabled(!mealAlertEnabled);
                          triggerToast(mealAlertEnabled ? "매일 급식 아침 알림이 해제되었습니다." : "매일 아침 8시 급식 알림 시스템이 정상 예약되었습니다.");
                        }}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                </div>

                {/* Sub links listing buttons */}
                <div className="bg-white rounded-3xl border border-outline-variant/10 shadow-sm overflow-hidden divide-y divide-outline-variant/20">
                  <button 
                    onClick={() => triggerToast("오륜중학교 급식 영양팀 고객센터: 02-3456-7890 (내선 3번)")}
                    className="w-full flex items-center justify-between p-5 hover:bg-primary-container/5 transition-all text-left"
                  >
                    <span className="font-bold text-sm text-on-surface flex items-center gap-3">
                      <span>🎧</span>
                      <span>고객센터 / 문의하기</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-outline" />
                  </button>

                  <button 
                    onClick={() => triggerToast("본 웹 앱은 오륜중학교 급식 기준을 준수하며, 가공되지 않은 순수 식단 계산 로직을 사용합니다.")}
                    className="w-full flex items-center justify-between p-5 hover:bg-primary-container/5 transition-all text-left"
                  >
                    <span className="font-bold text-sm text-on-surface flex items-center gap-3">
                      <span>📄</span>
                      <span>급식 앱 이용약관</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-outline" />
                  </button>

                  <button 
                    onClick={handleLogoutSim}
                    className="w-full flex items-center justify-between p-5 hover:bg-rose-50 transition-all text-left text-rose-600 font-semibold"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm flex items-center gap-3">
                        <LogOut className="w-4 h-4 text-rose-500" />
                        <span>로그아웃</span>
                      </span>
                      <p className="text-[11px] text-rose-400 ml-7">현재 기기 세션 보존 상태를 해제합니다.</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-rose-450" />
                  </button>
                </div>

              </section>

              {/* Allergy selection dialog modal popup */}
              <AnimatePresence>
                {showAddAllergyModal && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                  >
                    <motion.div 
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0.95 }}
                      className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl relative space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="font-bold text-base text-on-surface">알레르기 유발 항원 추가</h3>
                        <button 
                          onClick={() => setShowAddAllergyModal(false)}
                          className="p-1 rounded-full hover:bg-surface-container-high"
                        >
                          <X className="w-5 h-5 text-on-surface-variant" />
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2 py-2">
                        {["밀", "대두", "우유", "땅콩", "난류", "새우", "쇠고기", "돼지고기", "닭고기", "생선", "메밀", "조개류", "토마토"].map((allergy) => {
                          const hasSelected = userAllergies.includes(allergy);
                          return (
                            <button
                              key={allergy}
                              onClick={() => {
                                if (hasSelected) {
                                  handleRemoveAllergy(allergy);
                                } else {
                                  handleAddAllergy(allergy);
                                }
                              }}
                              className={`py-2 px-1 rounded-xl text-xs font-semibold border transition-all text-center ${
                                hasSelected 
                                  ? 'bg-rose-100 text-rose-700 border-rose-300' 
                                  : 'bg-surface-container-high border-transparent hover:border-outline-variant text-on-surface'
                              }`}
                            >
                              {allergy}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        onClick={() => setShowAddAllergyModal(false)}
                        className="w-full py-2.5 bg-primary text-white font-bold text-xs rounded-xl"
                      >
                        닫기
                      </button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Profile Footer */}
              <footer className="py-10 text-center space-y-2 border-t border-outline-variant/10">
                <p className="font-bold text-xs text-on-surface-variant">© 2026 오륜중학교 급식 관리본부</p>
                <p className="text-[11px] text-on-surface-variant/75 font-medium leading-relaxed">
                  본 응용 소프트웨어는 학교 내에서 급식 칼로리와 영양 안전 지표를 자율 조절하기 위하여 학생 및 교직원 전용으로 설계되었습니다.
                </p>
              </footer>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* --- Sticky Bottom Navigation Bar (하단 내비게이션) --- */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-surface-card/90 backdrop-blur-xl flex justify-around items-center px-4 py-3.5 pb-safe rounded-t-3xl border-t border-outline-variant/30 shadow-[0_-10px_25px_-5px_rgba(79,111,0,0.06)]">
        
        {/* Tab 1: HOME */}
        <button 
          onClick={() => setCurrentTab("home")}
          className={`flex flex-col items-center justify-center transition-all px-4 py-1.5 duration-200 outline-none select-none rounded-xl active:scale-90 ${
            currentTab === "home" 
              ? 'bg-primary text-white shadow-md shadow-primary/10' 
              : 'text-on-surface-variant hover:opacity-80'
          }`}
        >
          <HomeIcon className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-bold">홈</span>
        </button>

        {/* Tab 2: WEEKLY SCHEDULE */}
        <button 
          onClick={() => {
            setCurrentTab("schedule");
            // Set view date context automatically back to KST calculated value
            setSelectedDateState(defaultSelectedDate);
          }}
          className={`flex flex-col items-center justify-center transition-all px-4 py-1.5 duration-200 outline-none select-none rounded-xl active:scale-90 ${
            currentTab === "schedule" 
              ? 'bg-primary text-white shadow-md shadow-primary/10' 
              : 'text-on-surface-variant hover:opacity-80'
          }`}
        >
          <Calendar className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-bold">식단표</span>
        </button>

        {/* Tab 3: NUTRITION CALCULATOR */}
        <button 
          onClick={() => setCurrentTab("nutrition")}
          className={`flex flex-col items-center justify-center transition-all px-4 py-1.5 duration-200 outline-none select-none rounded-xl active:scale-90 ${
            currentTab === "nutrition" 
              ? 'bg-primary text-white shadow-md shadow-primary/10' 
              : 'text-on-surface-variant hover:opacity-80'
          }`}
        >
          <Calculator className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-bold">영양계산</span>
        </button>

        {/* Tab 4: PROFILE */}
        <button 
          onClick={() => setCurrentTab("profile")}
          className={`flex flex-col items-center justify-center transition-all px-4 py-1.5 duration-200 outline-none select-none rounded-xl active:scale-90 ${
            currentTab === "profile" 
              ? 'bg-primary text-white shadow-md shadow-primary/10' 
              : 'text-on-surface-variant hover:opacity-80'
          }`}
        >
          <User className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-bold">프로필</span>
        </button>

      </nav>

    </div>
  );
}
