import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import PantrySection from './components/PantrySection';
import RecipeListSection from './components/RecipeListSection';
import ChefAssistant from './components/ChefAssistant';
import ShoppingListSection from './components/ShoppingListSection';
import RecipeDetailModal from './components/RecipeDetailModal';
import AuthModal from './components/AuthModal';
import OnboardingModal from './components/OnboardingModal';
import InstallAppBanner from './components/InstallAppBanner';
import UpdateNotification from './components/UpdateNotification';
import { INGREDIENTS } from './data/ingredientsData';
import { calculateRecipeMatch } from './utils/recipeMatcher';
import { getCurrentUser, setCurrentUser as setStoredCurrentUser, getStoredUsers, saveStoredUsers } from './utils/authManager';
import { getStorageItem, setStorageItem } from './utils/storage';
import { registerNativeBackButton, syncNativeStatusBar } from './utils/nativeBridge';
import { triggerHapticImpact } from './utils/haptics';
import { mergeShoppingItems } from './utils/shoppingListUtils';

// Lazy loaded components & modals for code splitting & initial load performance
const WheelOfFood = lazy(() => import('./components/WheelOfFood'));
const CreateRecipeModal = lazy(() => import('./components/CreateRecipeModal'));

export default function App() {
  // Theme State
  const [theme, setTheme] = useState(() => {
    return getStorageItem('np_theme', 'light');
  });

  // Current User State
  const [currentUser, setCurrentUser] = useState(() => {
    return getCurrentUser();
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(() => !getStorageItem('np_onboarding_done', false));
  const [isCreateRecipeModalOpen, setIsCreateRecipeModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 2800);
  };

  // Active Tab: 'pantry', 'recipes', 'wheel', 'chef', 'shopping'
  const [activeTab, setActiveTab] = useState('pantry');

  // Recipes Catalog State (Lazy Loaded asynchronously for fast initial page load)
  const [recipes, setRecipes] = useState([]);
  const [isRecipesLoading, setIsRecipesLoading] = useState(true);

  useEffect(() => {
    import('./data/recipesData')
      .then((mod) => {
        setRecipes(mod.RECIPES);
        setIsRecipesLoading(false);
      })
      .catch((err) => {
        console.error('Tarif verisi yüklenirken hata oluştu:', err);
        setIsRecipesLoading(false);
      });
  }, []);

  // Selected Ingredients State (Loaded from current user, guest storage or defaults)
  const [selectedIngredients, setSelectedIngredients] = useState(() => {
    if (currentUser && currentUser.pantry) {
      return currentUser.pantry;
    }
    const guestData = getStorageItem('np_guest_data', null);
    if (guestData && Array.isArray(guestData.pantry)) {
      return guestData.pantry;
    }
    return ['yumurta', 'domates', 'biber_yesil', 'sogan', 'aycicek_yagi', 'makarna', 'tuz', 'karabiber'];
  });

  // Favorites State
  const [favoriteIds, setFavoriteIds] = useState(() => {
    if (currentUser && currentUser.favorites) {
      return currentUser.favorites;
    }
    const guestData = getStorageItem('np_guest_data', null);
    if (guestData && Array.isArray(guestData.favorites)) {
      return guestData.favorites;
    }
    return ['menemen', 'kiymali_makarna'];
  });

  // Custom Recipes State (Personal Recipe Book)
  const [customRecipes, setCustomRecipes] = useState(() => {
    if (currentUser && currentUser.customRecipes && currentUser.customRecipes.length > 0) {
      return currentUser.customRecipes;
    }
    const saved = getStorageItem('np_custom_recipes', null);
    if (saved && Array.isArray(saved) && saved.length > 0) {
      return saved;
    }
    return [
      {
        id: 'custom-anne-kofte',
        title: 'Annemin Özel Baharatlı Köftesi',
        category: 'Etli ve Tavuklu Ana Yemekler',
        cuisine: 'Anne Mutfağı',
        prepTime: 15,
        cookTime: 20,
        servings: 4,
        difficulty: 'Kolay',
        calories: 340,
        imageEmoji: '🧆',
        description: 'Bizim evin vazgeçilmez akşam yemeği. Bol kimyon ve anne sevgisiyle yoğrulmuş özel tarif.',
        isCustom: true,
        author: 'Siz',
        requiredIngredients: [
          { id: 'kiyma', amount: '500g' },
          { id: 'sogan', amount: '1 adet' },
          { id: 'sarimsak', amount: '2 diş' },
          { id: 'yumurta', amount: '1 adet' },
          { id: 'ekmek', amount: '2 dilim' }
        ],
        optionalIngredients: [
          { id: 'maydanoz', amount: 'Yarım demet' },
          { id: 'zeytinyagi', amount: '2 yemek kaşığı' }
        ],
        spices: [
          { id: 'kimyon', amount: '1 tatlı kaşığı' },
          { id: 'karabiber', amount: '1 çay kaşığı' },
          { id: 'pul_biber', amount: '1 çay kaşığı' },
          { id: 'tuz', amount: '1 tatlı kaşığı' }
        ],
        instructions: [
          'Soğan ve sarımsağı rendeleyip suyunu sıkın.',
          'Kıyma, bayat ekmek içi, yumurta, soğan, sarımsak ve tüm baharatları geniş bir kasede 5-10 dakika yoğurun.',
          'Ceviz büyüklüğünde parçalar alıp yassı köfteler şekillendirin.',
          'Az yağlı tavada veya döküm ızgarada her iki tarafını 3-4 dakika nar gibi pişirin.'
        ],
        tags: ['ozel-tarif', 'anne-tarifi', 'kofte', 'protein'],
        tips: 'Köfteleri şekillendirdikten sonra dolapta 15 dakika dinlendirirseniz çok daha sulu ve lezzetli kalır.'
      }
    ];
  });

  // Shopping List State
  const [shoppingList, setShoppingList] = useState(() => {
    if (currentUser && currentUser.shoppingList) {
      return currentUser.shoppingList;
    }
    const guestData = getStorageItem('np_guest_data', null);
    if (guestData && Array.isArray(guestData.shoppingList)) {
      return guestData.shoppingList;
    }
    return [
      { id: '1', name: '1 kg Süt', completed: false },
      { id: '2', name: 'Kaşar Peyniri', completed: true }
    ];
  });

  // Active Selected Recipe for Modal
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // Sync theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    setStorageItem('np_theme', theme);
    syncNativeStatusBar(theme);
  }, [theme]);

  // Android hardware back button handling in native Capacitor shell
  useEffect(() => {
    return registerNativeBackButton(() => {
      if (selectedRecipe) {
        setSelectedRecipe(null);
        return true;
      }
      if (isCreateRecipeModalOpen) {
        setIsCreateRecipeModalOpen(false);
        setEditingRecipe(null);
        return true;
      }
      if (isAuthModalOpen) {
        setIsAuthModalOpen(false);
        return true;
      }
      if (activeTab !== 'pantry') {
        setActiveTab('pantry');
        return true;
      }
      return false;
    });
  }, [selectedRecipe, isCreateRecipeModalOpen, isAuthModalOpen, activeTab]);

  // Persist guest custom recipes only when not logged in
  useEffect(() => {
    if (!currentUser) {
      setStorageItem('np_custom_recipes', customRecipes);
    }
  }, [customRecipes, currentUser]);

  // Sync changes back to active user's persistent profile or guest storage
  const syncToActiveUser = (updatedPantry, updatedFavorites, updatedShopping, updatedCustomRecipes) => {
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        pantry: updatedPantry !== undefined ? updatedPantry : selectedIngredients,
        favorites: updatedFavorites !== undefined ? updatedFavorites : favoriteIds,
        shoppingList: updatedShopping !== undefined ? updatedShopping : shoppingList,
        customRecipes: updatedCustomRecipes !== undefined ? updatedCustomRecipes : customRecipes
      };

      setStoredCurrentUser(updatedUser);
      
      // Also update in all users array
      const allUsers = getStoredUsers();
      const updatedUsers = allUsers.map(u => u.id === updatedUser.id ? updatedUser : u);
      saveStoredUsers(updatedUsers);
    } else {
      // Misafir Modu: Yerel depolamaya kaydet
      const currentGuest = getStorageItem('np_guest_data', {}) || {};
      const updatedGuest = {
        ...currentGuest,
        pantry: updatedPantry !== undefined ? updatedPantry : selectedIngredients,
        favorites: updatedFavorites !== undefined ? updatedFavorites : favoriteIds,
        shoppingList: updatedShopping !== undefined ? updatedShopping : shoppingList,
        customRecipes: updatedCustomRecipes !== undefined ? updatedCustomRecipes : customRecipes
      };
      setStorageItem('np_guest_data', updatedGuest);
    }
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Auth Handlers
  const handleUserLogin = (user) => {
    setCurrentUser(user);
    setStoredCurrentUser(user);
    setSelectedIngredients(user.pantry || []);
    setFavoriteIds(user.favorites || []);
    setShoppingList(user.shoppingList || []);
    if (user.customRecipes && user.customRecipes.length > 0) {
      setCustomRecipes(user.customRecipes);
    }
  };

  const handleUserLogout = () => {
    setCurrentUser(null);
    setStoredCurrentUser(null);
    // Misafir verilerine geri dön
    const guestData = getStorageItem('np_guest_data', null);
    setSelectedIngredients(guestData?.pantry || ['yumurta', 'domates', 'biber_yesil', 'sogan', 'aycicek_yagi', 'makarna', 'tuz', 'karabiber']);
    setFavoriteIds(guestData?.favorites || ['menemen', 'kremali_mantarli_makarna']);
    setShoppingList(guestData?.shoppingList || [
      { id: '1', name: '1 kg Süt', completed: false },
      { id: '2', name: 'Kaşar Peyniri', completed: true }
    ]);
  };

  // Pantry Handlers
  const toggleIngredient = (id) => {
    setSelectedIngredients(prev => {
      const next = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      syncToActiveUser(next, undefined, undefined, undefined);
      return next;
    });
  };

  const clearIngredients = () => {
    setSelectedIngredients([]);
    syncToActiveUser([], undefined, undefined, undefined);
  };

  // Favorite Handlers
  const toggleFavorite = (recipeId) => {
    setFavoriteIds(prev => {
      const next = prev.includes(recipeId) ? prev.filter(id => id !== recipeId) : [...prev, recipeId];
      syncToActiveUser(undefined, next, undefined, undefined);
      return next;
    });
  };

  // Custom Recipe Handlers (Tarif Defterim)
  const handleSaveCustomRecipe = (recipeData) => {
    setCustomRecipes(prev => {
      const existsIndex = prev.findIndex(r => r.id === recipeData.id);
      let updated;
      if (existsIndex >= 0) {
        updated = [...prev];
        updated[existsIndex] = recipeData;
      } else {
        updated = [recipeData, ...prev];
      }
      syncToActiveUser(undefined, undefined, undefined, updated);
      return updated;
    });

    // Auto open created recipe
    setSelectedRecipe(recipeData);
    setEditingRecipe(null);
  };

  const handleDeleteCustomRecipe = (recipeId) => {
    setCustomRecipes(prev => {
      const updated = prev.filter(r => r.id !== recipeId);
      syncToActiveUser(undefined, undefined, undefined, updated);
      return updated;
    });
    if (selectedRecipe?.id === recipeId) {
      setSelectedRecipe(null);
    }
  };

  const handleEditCustomRecipe = (recipe) => {
    setEditingRecipe(recipe);
    setIsCreateRecipeModalOpen(true);
  };

  // Shopping List Handlers
  const addShoppingItem = (name) => {
    const { list } = mergeShoppingItems(shoppingList, [{ name }]);
    setShoppingList(list);
    syncToActiveUser(undefined, undefined, list, undefined);
  };

  const addMissingIngredientsToShopping = (missingItems) => {
    const incoming = missingItems.map(item => {
      const found = INGREDIENTS.find(i => i.id === item.id);
      return {
        name: `${found ? found.name : item.id} (${item.amount || 'Yeteri kadar'})`
      };
    });

    const { list } = mergeShoppingItems(shoppingList, incoming);
    setShoppingList(list);
    syncToActiveUser(undefined, undefined, list, undefined);
    showToast(`${incoming.length} eksik malzeme pazar listenize işlendi! 🛒`);
  };

  const toggleShoppingItem = (id) => {
    const next = shoppingList.map(item => {
      if (item.id === id) {
        return { ...item, completed: !item.completed };
      }
      return item;
    });
    setShoppingList(next);
    syncToActiveUser(undefined, undefined, next, undefined);
  };

  const removeShoppingItem = (id) => {
    const next = shoppingList.filter(item => item.id !== id);
    setShoppingList(next);
    syncToActiveUser(undefined, undefined, next, undefined);
  };

  const clearCompletedShopping = () => {
    const next = shoppingList.filter(item => !item.completed);
    setShoppingList(next);
    syncToActiveUser(undefined, undefined, next, undefined);
  };

  // Combine built-in and user custom recipes
  const allRecipes = useMemo(() => {
    return [...customRecipes, ...recipes];
  }, [customRecipes, recipes]);

  // Calculate 100% cookable recipes count
  const cookableRecipes = useMemo(() => {
    return allRecipes.filter(recipe => {
      const match = calculateRecipeMatch(recipe, selectedIngredients);
      return match.isFullyCookable;
    });
  }, [allRecipes, selectedIngredients]);

  return (
    <div className="app-container">
      {/* Header with User Profile Trigger */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pantryCount={selectedIngredients.length}
        shoppingCount={shoppingList.filter(i => !i.completed).length}
        theme={theme}
        toggleTheme={toggleTheme}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* PWA Install Banner */}
      <InstallAppBanner />

      {/* Main Content Body */}
      <main className="main-wrapper">
        {activeTab === 'pantry' && (
          <PantrySection
            selectedIngredients={selectedIngredients}
            toggleIngredient={toggleIngredient}
            clearIngredients={clearIngredients}
            cookableCount={cookableRecipes.length}
            cookableRecipes={cookableRecipes}
            onSelectRecipe={(recipe) => setSelectedRecipe(recipe)}
            onViewRecipes={() => setActiveTab('recipes')}
            onOpenWheel={() => setActiveTab('wheel')}
          />
        )}

        {activeTab === 'recipes' && (
          <RecipeListSection
            recipes={allRecipes}
            isLoading={isRecipesLoading}
            selectedIngredientIds={selectedIngredients}
            onSelectRecipe={(recipe) => setSelectedRecipe(recipe)}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
            onAddMissingToShopping={addMissingIngredientsToShopping}
            onOpenCreateRecipe={() => {
              setEditingRecipe(null);
              setIsCreateRecipeModalOpen(true);
            }}
          />
        )}

        {activeTab === 'wheel' && (
          <Suspense fallback={
            <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--text-secondary)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🎡</div>
              <div style={{ fontWeight: 600 }}>Yemek Çarkı Hazırlanıyor...</div>
            </div>
          }>
            <WheelOfFood
              recipes={allRecipes}
              cookableRecipes={cookableRecipes}
              onSelectRecipe={(recipe) => setSelectedRecipe(recipe)}
            />
          </Suspense>
        )}

        {activeTab === 'chef' && (
          <ChefAssistant
            selectedIngredientIds={selectedIngredients}
            onSelectRecipe={(recipe) => setSelectedRecipe(recipe)}
          />
        )}

        {activeTab === 'shopping' && (
          <ShoppingListSection
            shoppingList={shoppingList}
            onToggleItem={toggleShoppingItem}
            onAddItem={addShoppingItem}
            onRemoveItem={removeShoppingItem}
            onClearCompleted={clearCompletedShopping}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={(tab) => {
          triggerHapticImpact();
          setActiveTab(tab);
        }}
        pantryCount={selectedIngredients.length}
        shoppingCount={shoppingList.filter(i => !i.completed).length}
      />

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <RecipeDetailModal
          recipe={selectedRecipe}
          selectedIngredientIds={selectedIngredients}
          onClose={() => setSelectedRecipe(null)}
          isFavorite={favoriteIds.includes(selectedRecipe.id)}
          onToggleFavorite={toggleFavorite}
          onAddMissingToShopping={addMissingIngredientsToShopping}
          onEditCustomRecipe={handleEditCustomRecipe}
          onDeleteCustomRecipe={handleDeleteCustomRecipe}
          currentUser={currentUser}
        />
      )}

      {/* Create / Edit Custom Recipe Modal (Lazy Loaded) */}
      <Suspense fallback={null}>
        {isCreateRecipeModalOpen && (
          <CreateRecipeModal
            key={editingRecipe?.id || 'new-recipe'}
            isOpen={isCreateRecipeModalOpen}
            onClose={() => {
              setIsCreateRecipeModalOpen(false);
              setEditingRecipe(null);
            }}
            onSaveRecipe={handleSaveCustomRecipe}
            initialRecipe={editingRecipe}
            currentUser={currentUser}
          />
        )}
      </Suspense>

      {/* User Login & Profile Modal */}
      {isAuthModalOpen && (
        <AuthModal
          currentUser={currentUser}
          onLogin={handleUserLogin}
          onLogout={handleUserLogout}
          onUpdateUser={(updated) => setCurrentUser(updated)}
          onClose={() => setIsAuthModalOpen(false)}
          pantryCount={selectedIngredients.length}
          favoritesCount={favoriteIds.length}
          shoppingCount={shoppingList.filter(i => !i.completed).length}
          currentPantry={selectedIngredients}
          currentFavorites={favoriteIds}
          currentShoppingList={shoppingList}
          currentCustomRecipes={customRecipes}
        />
      )}

      {/* First-launch Onboarding Guide */}
      {showOnboarding && (
        <OnboardingModal
          onFinish={() => {
            setStorageItem('np_onboarding_done', true);
            setShowOnboarding(false);
          }}
        />
      )}

      {/* PWA Update Notification Banner */}
      <UpdateNotification />

      {/* Mobile-friendly Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: '92px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1300,
            background: 'var(--text-primary)',
            color: 'var(--bg-primary)',
            padding: '0.68rem 1.15rem',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.84rem',
            fontWeight: 700,
            boxShadow: '0 10px 28px rgba(0, 0, 0, 0.25)',
            whiteSpace: 'nowrap',
            maxWidth: '90vw',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            animation: 'slideUp 0.2s ease'
          }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
