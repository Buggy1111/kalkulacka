# Firebase integrace pro Kalkulačku pro pečení

## 📋 Co je potřeba udělat

### 1. Nastavení Firebase projektu
- Vytvořit nový projekt na [Firebase Console](https://console.firebase.google.com)
- Povolit Firebase Authentication (Google + Email/Password)
- Vytvořit Firestore databázi (začít v test módu, později přidat security rules)
- Získat konfigurace pro web aplikaci

### 2. Instalace Firebase balíčků
```bash
npm install firebase
npm install react-firebase-hooks  # pro snadnější práci s Firebase v Reactu
```

### 3. Struktura databáze v Firestore

```
bakery-calculator/
├── users/
│   └── {userId}/
│       ├── profile/
│       │   ├── displayName: string
│       │   ├── email: string
│       │   ├── createdAt: timestamp
│       │   └── plan: 'free' | 'premium'
│       │
│       └── settings/
│           ├── currency: string
│           ├── defaultMargin: number
│           ├── vatRate: number
│           └── roundingPrecision: number
│
├── ingredients/
│   └── {userId}/
│       └── {ingredientId}/
│           ├── id: string
│           ├── name: string
│           ├── pricePerUnit: number
│           ├── unit: 'g' | 'kg' | 'ml' | 'l' | 'pcs' | 'tsp' | 'tbsp' | 'cup'
│           ├── supplier?: string
│           ├── category?: string
│           ├── lastUpdated: timestamp
│           └── createdBy: userId
│
├── recipes/
│   └── {userId}/
│       └── {recipeId}/
│           ├── id: string
│           ├── name: string
│           ├── description?: string
│           ├── ingredients: array
│           │   └── {
│           │       ingredientId: string
│           │       amount: number
│           │       unit: string
│           │   }
│           ├── servings: number
│           ├── preparationTime?: number
│           ├── bakingTime?: number
│           ├── bakingTemperature?: number
│           ├── instructions?: array<string>
│           ├── tags?: array<string>
│           ├── isPublic: boolean
│           ├── createdAt: timestamp
│           ├── updatedAt: timestamp
│           └── createdBy: userId
│
└── sharedRecipes/  # Veřejně sdílené recepty
    └── {recipeId}/
        ├── ...všechna data receptu
        ├── authorId: string
        ├── authorName: string
        ├── likes: number
        └── views: number
```

### 4. Firebase konfigurace

Vytvořit soubor `src/config/firebase.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "...",
  measurementId: "..."
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);
```

### 5. Upravit Zustand store

Přepsat `src/store/useStore.ts` aby pracoval s Firebase místo localStorage:

```typescript
// Příklad funkce pro načtení dat z Firebase
const loadUserData = async (userId: string) => {
  const ingredientsRef = collection(db, `ingredients/${userId}`);
  const recipesRef = collection(db, `recipes/${userId}`);
  
  const ingredientsSnapshot = await getDocs(ingredientsRef);
  const recipesSnapshot = await getDocs(recipesRef);
  
  // Převést na data...
};

// Příklad funkce pro uložení
const saveIngredient = async (userId: string, ingredient: Ingredient) => {
  const docRef = doc(db, `ingredients/${userId}`, ingredient.id);
  await setDoc(docRef, {
    ...ingredient,
    lastUpdated: serverTimestamp()
  });
};
```

### 6. Přidat autentizaci

Vytvořit komponenty:
- `src/components/auth/LoginForm.tsx` - přihlašovací formulář
- `src/components/auth/RegisterForm.tsx` - registrace
- `src/components/auth/AuthGuard.tsx` - ochrana privátních stránek

### 7. Security Rules pro Firestore

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Uživatelé mohou číst a upravovat pouze svá data
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /ingredients/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /recipes/{userId}/{document=**} {
      allow read: if request.auth != null && 
        (request.auth.uid == userId || resource.data.isPublic == true);
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Veřejné recepty může číst kdokoliv přihlášený
    match /sharedRecipes/{recipeId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.authorId;
      allow update: if request.auth != null && 
        request.auth.uid == resource.data.authorId;
      allow delete: if request.auth != null && 
        request.auth.uid == resource.data.authorId;
    }
  }
}
```

### 8. Offline podpora

Firebase má vestavěnou offline podporu:

```typescript
import { enableIndexedDbPersistence } from 'firebase/firestore';

// Povolit offline cache
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code === 'failed-precondition') {
    console.log('Persistence failed - multiple tabs open');
  } else if (err.code === 'unimplemented') {
    console.log('Persistence not available');
  }
});
```

### 9. Migrace existujících dat

Vytvořit migrační skript pro přesun dat z localStorage do Firebase:

```typescript
const migrateToFirebase = async (userId: string) => {
  // Načíst data z localStorage
  const localData = localStorage.getItem('bakery-calculator-storage');
  if (!localData) return;
  
  const parsed = JSON.parse(localData);
  
  // Nahrát do Firebase
  const batch = writeBatch(db);
  
  // Migrovat ingredience
  parsed.ingredients?.forEach((ing: Ingredient) => {
    const docRef = doc(db, `ingredients/${userId}`, ing.id);
    batch.set(docRef, ing);
  });
  
  // Migrovat recepty
  parsed.recipes?.forEach((recipe: Recipe) => {
    const docRef = doc(db, `recipes/${userId}`, recipe.id);
    batch.set(docRef, recipe);
  });
  
  await batch.commit();
  
  // Smazat localStorage po úspěšné migraci
  localStorage.removeItem('bakery-calculator-storage');
};
```

### 10. Výhody Firebase integrace

✅ **Synchronizace mezi zařízeními** - data dostupná všude
✅ **Zálohování** - data v cloudu, neztrácí se
✅ **Sdílení receptů** - možnost publikovat recepty
✅ **Týmová spolupráce** - více lidí může pracovat na stejných datech
✅ **Offline režim** - funguje i bez internetu
✅ **Škálovatelnost** - zvládne tisíce uživatelů
✅ **Real-time aktualizace** - změny se projeví okamžitě

### 11. Cenové plány Firebase

**Spark Plan (Free)**:
- 1 GB úložiště
- 10 GB/měsíc přenos
- 50k čtení/den
- 20k zápisů/den
- Postačí pro stovky uživatelů

**Blaze Plan (Pay as you go)**:
- $0.18 za GB úložiště
- $0.06 za 100k čtení
- $0.18 za 100k zápisů
- Pro větší projekty

### 12. Implementační kroky

1. **Fáze 1**: Nastavit Firebase projekt a autentizaci
2. **Fáze 2**: Implementovat přihlašování/registraci
3. **Fáze 3**: Přepsat store na Firebase operace
4. **Fáze 4**: Přidat offline podporu
5. **Fáze 5**: Implementovat sdílení receptů
6. **Fáze 6**: Přidat notifikace a real-time sync

### 13. Alternativy k Firebase

Pokud Firebase nevyhovuje:
- **Supabase** - open source alternativa
- **Appwrite** - self-hosted backend
- **PocketBase** - jednoduchý backend v Go
- **MongoDB Atlas** - pokud preferujete MongoDB

## 📝 Poznámky

- Firebase Authentication je zdarma (bez limitu uživatelů)
- Firestore má generous free tier pro začátek
- Doporučuji začít s email/password auth, později přidat Google
- Security rules jsou kritické - nikdy nenechávat databázi otevřenou!