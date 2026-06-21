import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// In a real production app, these would be in separate JSON files in /public/locales
const resources = {
  en: {
    translation: {
      "selectLanguage": "Select Language",
      "searchLanguage": "Search Language...",
      "login": "Login / Start",
      "enterName": "Enter your name",
      "welcome": "Welcome to MyWorld",
      "city": "City",
      "world": "World",
      "quests": "Quests",
      "profile": "Profile",
      "population": "Population",
      "happiness": "Happiness",
      "buildMode": "Build Mode",
      "inventory": "Inventory",
      "place": "Place Here",
      "tree_1": "Oak Tree",
      "house_2": "Cozy House",
      "car_1": "Sports Car",
      "cat_all": "All",
      "cat_building": "Buildings",
      "cat_road": "Roads",
      "cat_vehicle": "Vehicles",
      "cat_decoration": "Props",
      "cat_nature": "Nature",
      "ctrl_rotate": "Rotate",
      "ctrl_move": "Move",
      "ctrl_delete": "Delete",
      "ctrl_deselect": "Cancel",
      "ctrl_selected": "Selected:",
      "ctrl_click_grid": "Click grid to move object"
    }
  },
  ru: {
    translation: {
      "selectLanguage": "Выберите Язык",
      "searchLanguage": "Поиск языка...",
      "login": "Войти / Начать",
      "enterName": "Введите ваше имя",
      "welcome": "Добро пожаловать в MyWorld",
      "city": "Город",
      "world": "Мир",
      "quests": "Задания",
      "profile": "Профиль",
      "population": "Население",
      "happiness": "Счастье",
      "buildMode": "Режим Строительства",
      "inventory": "Инвентарь",
      "place": "Поставить здесь",
      "tree_1": "Дуб",
      "house_2": "Уютный дом",
      "car_1": "Спортивная машина",
      "cat_all": "Все",
      "cat_building": "Здания",
      "cat_road": "Дороги",
      "cat_vehicle": "Транспорт",
      "cat_decoration": "Декор",
      "cat_nature": "Природа",
      "ctrl_rotate": "Повернуть",
      "ctrl_move": "Переместить",
      "ctrl_delete": "Удалить",
      "ctrl_deselect": "Отмена",
      "ctrl_selected": "Выбрано:",
      "ctrl_click_grid": "Кликните по сетке для переноса"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en", // default language
    fallbackLng: "en",
    interpolation: {
      escapeValue: false 
    }
  });

export default i18n;
