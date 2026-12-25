import { Capacitor } from '@capacitor/core'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'

import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
} from 'firebase/firestore'

import authEditorial from './assets/auth-editorial.jpg'
import coachEditorial from './assets/coach-editorial.jpg'
import dashboardEditorial from './assets/dashboard-editorial.jpg'
import nutritionEditorial from './assets/nutrition-editorial.jpg'
import profileEditorial from './assets/profile-editorial.jpg'
import progressEditorial from './assets/progress-editorial.jpg'
import workoutsEditorial from './assets/workouts-editorial.jpg'
import {
  ActivityIcon,
  AlertCircleIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  AwardIcon,
  BowlIcon,
  BrandMark,
  CalendarIcon,
  CameraIcon,
  CheckCircleIcon,
  CheckIcon,
  ClipboardIcon,
  ClockIcon,
  DropletIcon,
  DumbbellIcon,
  EditIcon,
  EyeIcon,
  EyeOffIcon,
  FlameIcon,
  FootprintsIcon,
  GoogleLogoIcon,
  HeartIcon,
  HomeIcon,
  LayoutGridIcon,
  LeafIcon,
  LogOutIcon,
  MessageCircleIcon,
  MinusIcon,
  MoveHorizontalIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  SendIcon,
  SunIcon,
  TrashIcon,
  TrendingUpIcon,
  UserIcon,
  UtensilsIcon,
  WindIcon,
  XIcon,
} from './components/Icons'
import { auth, db } from './firebase'
import './App.css'

type Page =
  | 'navigation'
  | 'dashboard'
  | 'workouts'
  | 'nutrition'
  | 'ai'
  | 'progress'
  | 'profile'

type AuthMode = 'login' | 'signup' | 'forgot'

type ChatMessage = {
  role: 'user' | 'model'
  text: string
}

type FitnessProfile = {
  age: string
  height: string
  weight: string
  experience: string
  workoutLocation: string
  fitnessInterest: string
  activityLevel: string
}

type PlannedExercise = {
  id: string
  name: string
  duration: number
}

type WorkoutPlan = {
  id: string
  name: string
  date: string
  exercises: PlannedExercise[]
  completed: boolean
  createdAt: number
}

type DailyActivity = {
  date: string
  workouts: number
  minutes: number
  water: number
}

const emptyProfile: FitnessProfile = {
  age: '',
  height: '',
  weight: '',
  experience: 'Beginner',
  workoutLocation: 'Home',
  fitnessInterest: 'General Fitness',
  activityLevel: 'Moderate',
}

const navItems = [
  {
    id: 'dashboard' as const,
    title: 'Dashboard',
    shortLabel: 'Today',
    description: 'See today’s activity, water count, and your weekly rhythm at a glance.',
    image: dashboardEditorial,
    imageAlt: 'Open linen notebook and cup of green tea on a sunlit oak table',
    Icon: LayoutGridIcon,
  },
  {
    id: 'workouts' as const,
    title: 'Workouts',
    shortLabel: 'Workouts',
    description: 'Follow a gentle full-body routine or plan your own sessions for the week.',
    image: workoutsEditorial,
    imageAlt: 'Sunlit studio with oak floor, dumbbells, and rolled yoga mat',
    Icon: DumbbellIcon,
  },
  {
    id: 'nutrition' as const,
    title: 'Nutrition',
    shortLabel: 'Nutrition',
    description: 'Track glasses of water and browse simple, balanced everyday meal ideas.',
    image: nutritionEditorial,
    imageAlt: 'Bowl of oatmeal with fresh berries and sliced almonds in morning light',
    Icon: UtensilsIcon,
  },
  {
    id: 'ai' as const,
    title: 'Coach',
    shortLabel: 'Coach',
    description: 'Chat through questions about movement, rest, hydration, and daily habits.',
    image: coachEditorial,
    imageAlt: 'Fitness coach stretching on a cork mat in a bright studio',
    Icon: MessageCircleIcon,
  },
  {
    id: 'progress' as const,
    title: 'Progress',
    shortLabel: 'Progress',
    description: 'Look back on completed workouts, total minutes, and steady consistency.',
    image: progressEditorial,
    imageAlt: 'Running shoes resting on a sunlit brick garden path',
    Icon: TrendingUpIcon,
  },
  {
    id: 'profile' as const,
    title: 'Profile',
    shortLabel: 'Profile',
    description: 'Update your photo, personal details, and preferred way to train.',
    image: profileEditorial,
    imageAlt: 'Folded linen towels and eucalyptus on a wooden bench in sunlight',
    Icon: UserIcon,
  },
]

const topNavOrder: Exclude<Page, 'profile'>[] = [
  'navigation',
  'dashboard',
  'workouts',
  'nutrition',
  'ai',
  'progress',
]

const exercises = [
  {
    name: 'March in Place',
    duration: 40,
    description: 'Walk gently in place to warm up your legs and raise your heart rate.',
    Icon: FootprintsIcon,
  },
  {
    name: 'Bodyweight Squats',
    duration: 30,
    description: 'Lower comfortably and stand tall, keeping your heels planted.',
    Icon: DumbbellIcon,
  },
  {
    name: 'Wall Push-ups',
    duration: 30,
    description: 'Place hands on a sturdy wall and press slowly with steady breathing.',
    Icon: FlameIcon,
  },
  {
    name: 'Standing Side Steps',
    duration: 40,
    description: 'Step smoothly from side to side at a relaxed, rhythmic pace.',
    Icon: MoveHorizontalIcon,
  },
  {
    name: 'Cool Down',
    duration: 60,
    description: 'Slow your breathing, drop your shoulders, and shake out any tension.',
    Icon: WindIcon,
  },
]

const meals = {
  Breakfast: [
    { name: 'Oatmeal with milk and fruit', tag: 'Warm & filling', Icon: BowlIcon },
    { name: 'Egg with whole wheat bread', tag: 'Simple protein', Icon: SunIcon },
    { name: 'Yogurt with banana', tag: 'Quick & fresh', Icon: LeafIcon },
  ],
  Lunch: [
    { name: 'Rice with vegetables', tag: 'Everyday staple', Icon: BowlIcon },
    { name: 'Roti with daal', tag: 'Comfort & fiber', Icon: LeafIcon },
    { name: 'Chicken with salad', tag: 'Light & balanced', Icon: UtensilsIcon },
  ],
  Dinner: [
    { name: 'Roti with vegetables', tag: 'Easy evening meal', Icon: LeafIcon },
    { name: 'Rice with lentils', tag: 'Gentle & steady', Icon: BowlIcon },
    { name: 'Chicken with vegetables', tag: 'Protein & greens', Icon: UtensilsIcon },
  ],
  Snacks: [
    { name: 'Fresh seasonal fruit', tag: 'Natural energy', Icon: SunIcon },
    { name: 'Yogurt', tag: 'Cool & light', Icon: BowlIcon },
    { name: 'Nuts', tag: 'Crunchy handful', Icon: LeafIcon },
  ],
}

const suggestions = [
  'Suggest a gentle 10-minute home workout',
  'Simple tips to drink more water daily',
  'Why rest days actually help me improve',
  'Easy balanced meal ideas for busy days',
]

const pageTitles: Record<Page, string> = {
  navigation: 'Fitnexa — Everyday Movement & Wellness',
  dashboard: 'Dashboard — Fitnexa',
  workouts: 'Workouts — Fitnexa',
  nutrition: 'Nutrition — Fitnexa',
  ai: 'Coach — Fitnexa',
  progress: 'Progress — Fitnexa',
  profile: 'Profile — Fitnexa',
}

function getLocalDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function formatReadableDate(isoDate?: string) {
  const date = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date()
  if (Number.isNaN(date.getTime())) return isoDate || ''
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

function getInitials(name: string) {
  const clean = name.trim()
  if (!clean) return 'F'
  const parts = clean.split(/\s+/)
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

function createExerciseId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function getLastSevenDays() {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return {
      date: `${year}-${month}-${day}`,
      label: date.toLocaleDateString('en', {
        weekday: 'short',
      }),
    }
  })
}

const TIMER_RADIUS = 74
const TIMER_CIRCUMFERENCE = 2 * Math.PI * TIMER_RADIUS
const DAILY_WATER_GOAL = 8

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const [authMode, setAuthMode] = useState<AuthMode>('login')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  const [signupProfile, setSignupProfile] =
    useState<FitnessProfile>(emptyProfile)

  const [profileName, setProfileName] = useState('')
  const [profileImage, setProfileImage] = useState('')
  const [imageUploading, setImageUploading] = useState(false)

  const [fitnessProfile, setFitnessProfile] =
    useState<FitnessProfile>(emptyProfile)

  const [page, setPage] = useState<Page>('navigation')
  const [editingProfile, setEditingProfile] = useState(false)

  const [water, setWater] = useState(0)
  const [completedWorkouts, setCompletedWorkouts] = useState(0)
  const [workoutMinutes, setWorkoutMinutes] = useState(0)

  const [activityHistory, setActivityHistory] =
    useState<DailyActivity[]>([])

  const [started, setStarted] = useState(false)
  const [paused, setPaused] = useState(false)
  const [current, setCurrent] = useState(0)
  const [time, setTime] = useState(0)
  const [completed, setCompleted] = useState(false)

  const [mealTab, setMealTab] =
    useState<keyof typeof meals>('Breakfast')

  const [aiQuestion, setAiQuestion] = useState('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const chatEndRef = useRef<HTMLDivElement | null>(null)

  // WORKOUT PLANNER

  const [plans, setPlans] = useState<WorkoutPlan[]>([])
  const [plannerName, setPlannerName] = useState('')
  const [plannerDate, setPlannerDate] = useState(getLocalDate())

  const [plannerExercises, setPlannerExercises] = useState<
    PlannedExercise[]
  >([
    {
      id: createExerciseId(),
      name: '',
      duration: 10,
    },
  ])

  const [editingPlanId, setEditingPlanId] = useState<string | null>(null)
  const [plannerError, setPlannerError] = useState('')
  const [plannerSaving, setPlannerSaving] = useState(false)

  // UPDATE PAGE TITLE
  useEffect(() => {
    document.title = pageTitles[page]
  }, [page])

  // SCROLL CHAT TO LATEST MESSAGE
  useEffect(() => {
    if (page === 'ai' && (chatMessages.length > 0 || aiLoading)) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [chatMessages, aiLoading, page])

  // LOAD FIREBASE USER

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser)

      if (currentUser) {
        setPage('navigation')

        try {
          const snapshot = await getDoc(
            doc(db, 'users', currentUser.uid)
          )

          if (snapshot.exists()) {
            const data = snapshot.data()

            setProfileName(
              data.profileName || currentUser.displayName || ''
            )

            setProfileImage(data.profileImage || '')
            setWater(data.water ?? 0)
            setCompletedWorkouts(data.completedWorkouts ?? 0)
            setWorkoutMinutes(data.workoutMinutes ?? 0)

            setActivityHistory(data.activityHistory || [])

            setFitnessProfile({
              age: data.age?.toString() || '',
              height: data.height?.toString() || '',
              weight: data.weight?.toString() || '',
              experience: data.experience || 'Beginner',
              workoutLocation: data.workoutLocation || 'Home',
              fitnessInterest:
                data.fitnessInterest || 'General Fitness',
              activityLevel: data.activityLevel || 'Moderate',
            })
          } else {
            setProfileName(currentUser.displayName || '')
            setProfileImage('')
            setFitnessProfile(emptyProfile)
            setActivityHistory([])
          }
        } catch (error) {
          console.error('Loading error:', error)
        }
      } else {
        setProfileName('')
        setProfileImage('')
        setFitnessProfile(emptyProfile)
        setPlans([])
        setActivityHistory([])
      }

      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // SAVE USER DATA

  useEffect(() => {
    if (!user || loading) return

    const timeout = setTimeout(async () => {
      try {
        await setDoc(
          doc(db, 'users', user.uid),
          {
            profileName,
            email: user.email,
            ...fitnessProfile,
            water,
            completedWorkouts,
            workoutMinutes,
            activityHistory,
          },
          { merge: true }
        )
      } catch (error) {
        console.error('Saving error:', error)
      }
    }, 700)

    return () => clearTimeout(timeout)
  }, [
    user,
    loading,
    profileName,
    fitnessProfile,
    water,
    completedWorkouts,
    workoutMinutes,
    activityHistory,
  ])

  // DAILY ACTIVITY RECORDING

  function updateDailyActivity(
    field: 'workouts' | 'minutes' | 'water',
    amount: number
  ) {
    const todayDate = getLocalDate()

    setActivityHistory((previous) => {
      const existing = previous.find((item) => item.date === todayDate)

      if (existing) {
        return previous.map((item) =>
          item.date === todayDate
            ? {
                ...item,
                [field]: Math.max(0, item[field] + amount),
              }
            : item
        )
      }

      return [
        ...previous,
        {
          date: todayDate,
          workouts: field === 'workouts' ? Math.max(0, amount) : 0,
          minutes: field === 'minutes' ? Math.max(0, amount) : 0,
          water: field === 'water' ? Math.max(0, amount) : 0,
        },
      ]
    })
  }

  function completeWorkoutRecord() {
    setCompletedWorkouts((count) => count + 1)
    setWorkoutMinutes((minutes) => minutes + 3)

    updateDailyActivity('workouts', 1)
    updateDailyActivity('minutes', 3)
  }

  function changeWater(amount: number) {
    const actualChange =
      amount > 0
        ? amount
        : water > 0
          ? -1
          : 0

    if (actualChange === 0) return

    setWater((value) => Math.max(0, value + actualChange))
    updateDailyActivity('water', actualChange)
  }

  // LOAD WORKOUT PLANS

  useEffect(() => {
    if (!user) {
      setPlans([])
      return
    }

    const plansRef = collection(
      db,
      'users',
      user.uid,
      'workoutPlans'
    )

    const unsubscribe = onSnapshot(
      plansRef,
      (snapshot) => {
        const savedPlans = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as WorkoutPlan[]

        savedPlans.sort(
          (a, b) =>
            a.date.localeCompare(b.date) ||
            a.createdAt - b.createdAt
        )

        setPlans(savedPlans)
        setPlannerError('')
      },
      (error) => {
        console.error('Workout planner loading error:', error)
        setPlannerError('Unable to load workout plans. Check Firestore rules.')
      }
    )

    return () => unsubscribe()
  }, [user])

  // NAVIGATION

  function navigateTo(target: Page) {
    setPage(target)
    setEditingProfile(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function updateSignupProfile(
    field: keyof FitnessProfile,
    value: string
  ) {
    setSignupProfile((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  // PROFILE IMAGE

  async function handleProfileImage(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file || !user) return

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be smaller than 5 MB.')
      return
    }

    setImageUploading(true)

    try {
      const compressed = await new Promise<string>(
        (resolve, reject) => {
          const reader = new FileReader()

          reader.onerror = () =>
            reject(new Error('Unable to read image.'))

          reader.onload = () => {
            const image = new Image()

            image.onerror = () =>
              reject(new Error('Unable to process image.'))

            image.onload = () => {
              const maxSize = 300

              const scale = Math.min(
                maxSize / image.width,
                maxSize / image.height,
                1
              )

              const canvas = document.createElement('canvas')
              canvas.width = Math.round(image.width * scale)
              canvas.height = Math.round(image.height * scale)

              const context = canvas.getContext('2d')

              if (!context) {
                reject(new Error('Image processing failed.'))
                return
              }

              context.drawImage(
                image,
                0,
                0,
                canvas.width,
                canvas.height
              )

              resolve(canvas.toDataURL('image/jpeg', 0.65))
            }

            image.src = reader.result as string
          }

          reader.readAsDataURL(file)
        }
      )

      if (compressed.length > 700000) {
        throw new Error('Image is too large. Choose a smaller image.')
      }

      await setDoc(
        doc(db, 'users', user.uid),
        { profileImage: compressed },
        { merge: true }
      )

      setProfileImage(compressed)
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Unable to upload photo.'
      )
    } finally {
      setImageUploading(false)
    }
  }

  async function removeProfileImage() {
    if (!user) return

    try {
      await setDoc(
        doc(db, 'users', user.uid),
        { profileImage: '' },
        { merge: true }
      )

      setProfileImage('')
    } catch (error) {
      console.error(error)
      alert('Unable to remove photo.')
    }
  }

  // GOOGLE SIGN-IN

  async function handleGoogleSignIn() {
    setAuthError('')
    setAuthMessage('')
    setAuthLoading(true)

    try {
      let signedInUser: User

      if (Capacitor.isNativePlatform()) {
        const result = await FirebaseAuthentication.signInWithGoogle({
          skipNativeAuth: false,
        })

        const idToken = result.credential?.idToken

        if (!idToken) {
          throw new Error('Google sign-in did not return an ID token. Please try again.')
        }

        const credential = GoogleAuthProvider.credential(idToken)
        const authResult = await signInWithCredential(auth, credential)
        signedInUser = authResult.user
      } else {
        const authResult = await signInWithPopup(
          auth,
          new GoogleAuthProvider()
        )
        signedInUser = authResult.user
      }

      const userRef = doc(db, 'users', signedInUser.uid)
      const userSnapshot = await getDoc(userRef)

      if (!userSnapshot.exists()) {
        await setDoc(userRef, {
          profileName: signedInUser.displayName || '',
          email: signedInUser.email || '',
          profileImage: signedInUser.photoURL || '',
          ...emptyProfile,
          water: 0,
          completedWorkouts: 0,
          workoutMinutes: 0,
          activityHistory: [],
        })
      } else {
        await setDoc(
          userRef,
          {
            email: signedInUser.email || '',
            profileName:
              userSnapshot.data().profileName ||
              signedInUser.displayName ||
              '',
          },
          { merge: true }
        )
      }

      setPage('navigation')
    } catch (error: unknown) {
      const firebaseError = error as {
        code?: string
        message?: string
      }

      if (
        firebaseError.code === 'SIGN_IN_CANCELED' ||
        firebaseError.code === 'auth/popup-closed-by-user'
      ) {
        setAuthError('Google sign-in was cancelled.')
      } else {
        setAuthError(
          firebaseError.message || 'Google sign-in failed. Please try again.'
        )
      }

      console.error('Google sign-in error:', error)
    } finally {
      setAuthLoading(false)
    }
  }

  // AUTHENTICATION

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAuthError('')
    setAuthMessage('')
    setAuthLoading(true)

    try {
      if (authMode === 'signup') {
        const age = Number(signupProfile.age)
        const height = Number(signupProfile.height)
        const weight = Number(signupProfile.weight)

        if (authPassword.length < 6) {
          throw new Error('Password must contain at least 6 characters.')
        }

        if (!Number.isInteger(age) || age < 13 || age > 100) {
          throw new Error('Please enter a valid age.')
        }

        if (
          signupProfile.height &&
          (!Number.isFinite(height) || height < 50 || height > 250)
        ) {
          throw new Error('Please enter a valid height.')
        }

        if (
          signupProfile.weight &&
          (!Number.isFinite(weight) || weight < 20 || weight > 300)
        ) {
          throw new Error('Please enter a valid weight.')
        }

        const result = await createUserWithEmailAndPassword(
          auth,
          authEmail,
          authPassword
        )

        await updateProfile(result.user, {
          displayName: authName,
        })

        await setDoc(doc(db, 'users', result.user.uid), {
          profileName: authName,
          profileImage: '',
          email: authEmail,
          ...signupProfile,
          water: 0,
          completedWorkouts: 0,
          workoutMinutes: 0,
          activityHistory: [],
        })

        setProfileName(authName)
        setFitnessProfile(signupProfile)
        setPage('navigation')
      }

      if (authMode === 'login') {
        await signInWithEmailAndPassword(
          auth,
          authEmail,
          authPassword
        )

        setPage('navigation')
      }

      if (authMode === 'forgot') {
        await sendPasswordResetEmail(auth, authEmail)
        setAuthMessage('Password reset link sent to your email.')
      }
    } catch (error: unknown) {
      const firebaseError = error as {
        code?: string
        message?: string
      }

      const messages: Record<string, string> = {
        'auth/email-already-in-use': 'This email is already registered.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/weak-password': 'Password is too weak.',
        'auth/invalid-credential': 'Incorrect email or password.',
        'auth/user-not-found': 'No account found with this email.',
        'auth/wrong-password': 'Incorrect password.',
        'auth/too-many-requests': 'Too many attempts. Try again later.',
        'auth/network-request-failed': 'Check your internet connection.',
      }

      setAuthError(
        messages[firebaseError.code || ''] ||
          firebaseError.message ||
          'Something went wrong.'
      )
    } finally {
      setAuthLoading(false)
    }
  }

  async function handleLogout() {
    await signOut(auth)

    setPage('navigation')
    setAuthMode('login')
    setAuthPassword('')
    setShowPassword(false)
    setChatMessages([])
    setAiError('')
    setStarted(false)
    setCompleted(false)
    setPlans([])
    setActivityHistory([])
  }

  async function saveProfile() {
    if (!user) return

    try {
      await updateProfile(user, {
        displayName: profileName,
      })

      await setDoc(
        doc(db, 'users', user.uid),
        {
          profileName,
          ...fitnessProfile,
        },
        { merge: true }
      )

      setEditingProfile(false)
    } catch (error) {
      console.error(error)
      alert('Unable to save profile.')
    }
  }

  // WORKOUT TIMER

  useEffect(() => {
    if (!started || paused || completed) return

    const timer = setInterval(() => {
      setTime((previous) => {
        if (previous > 1) return previous - 1

        if (current < exercises.length - 1) {
          const next = current + 1
          setCurrent(next)
          return exercises[next].duration
        }

        setStarted(false)
        setCompleted(true)
        completeWorkoutRecord()
        return 0
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [started, paused, completed, current])

  function startWorkout() {
    setCurrent(0)
    setTime(exercises[0].duration)
    setCompleted(false)
    setPaused(false)
    setStarted(true)
  }

  function nextExercise() {
    if (current < exercises.length - 1) {
      const next = current + 1
      setCurrent(next)
      setTime(exercises[next].duration)
    } else {
      setStarted(false)
      setCompleted(true)
      completeWorkoutRecord()
    }
  }

  function resetWorkout() {
    setStarted(false)
    setPaused(false)
    setCompleted(false)
    setCurrent(0)
    setTime(0)
  }

  // WORKOUT PLANNER

  function addPlannerExercise() {
    setPlannerExercises((previous) => [
      ...previous,
      {
        id: createExerciseId(),
        name: '',
        duration: 10,
      },
    ])
  }

  function removePlannerExercise(id: string) {
    setPlannerExercises((previous) =>
      previous.filter((exercise) => exercise.id !== id)
    )
  }

  function updatePlannerExercise(
    id: string,
    field: 'name' | 'duration',
    value: string
  ) {
    setPlannerExercises((previous) =>
      previous.map((exercise) => {
        if (exercise.id !== id) return exercise

        return {
          ...exercise,
          [field]:
            field === 'duration'
              ? Number(value)
              : value,
        }
      })
    )
  }

  function resetPlannerForm() {
    setPlannerName('')
    setPlannerDate(getLocalDate())

    setPlannerExercises([
      {
        id: createExerciseId(),
        name: '',
        duration: 10,
      },
    ])

    setEditingPlanId(null)
    setPlannerError('')
  }

  async function saveWorkoutPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!user) {
      setPlannerError('Please login first.')
      return
    }

    const cleanName = plannerName.trim()

    const cleanExercises = plannerExercises
      .map((exercise) => ({
        ...exercise,
        name: exercise.name.trim(),
        duration: Number(exercise.duration),
      }))
      .filter((exercise) => exercise.name.length > 0)

    if (!cleanName) {
      setPlannerError('Please enter a plan name.')
      return
    }

    if (!plannerDate) {
      setPlannerError('Please select a date.')
      return
    }

    if (cleanExercises.length === 0) {
      setPlannerError('Add at least one exercise.')
      return
    }

    const invalidDuration = cleanExercises.some(
      (exercise) =>
        !Number.isFinite(exercise.duration) ||
        exercise.duration < 1 ||
        exercise.duration > 60
    )

    if (invalidDuration) {
      setPlannerError('Exercise duration must be between 1 and 60 minutes.')
      return
    }

    setPlannerSaving(true)
    setPlannerError('')

    try {
      const planData = {
        name: cleanName,
        date: plannerDate,
        exercises: cleanExercises,
      }

      if (editingPlanId) {
        await updateDoc(
          doc(
            db,
            'users',
            user.uid,
            'workoutPlans',
            editingPlanId
          ),
          planData
        )
      } else {
        await addDoc(
          collection(db, 'users', user.uid, 'workoutPlans'),
          {
            ...planData,
            completed: false,
            createdAt: Date.now(),
          }
        )
      }

      resetPlannerForm()
    } catch (error) {
      console.error('Plan save error:', error)

      setPlannerError(
        'Unable to save plan. Check your internet and Firestore rules.'
      )
    } finally {
      setPlannerSaving(false)
    }
  }

  function editWorkoutPlan(plan: WorkoutPlan) {
    setPlannerName(plan.name)
    setPlannerDate(plan.date)

    setPlannerExercises(
      plan.exercises.map((exercise) => ({
        ...exercise,
        id: exercise.id || createExerciseId(),
      }))
    )

    setEditingPlanId(plan.id)
    setPlannerError('')

    document
      .getElementById('workout-planner-form')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function deleteWorkoutPlan(planId: string) {
    if (!user) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this workout plan?'
    )

    if (!confirmed) return

    try {
      await deleteDoc(
        doc(db, 'users', user.uid, 'workoutPlans', planId)
      )

      if (editingPlanId === planId) {
        resetPlannerForm()
      }
    } catch (error) {
      console.error(error)
      setPlannerError('Unable to delete this plan.')
    }
  }

  async function togglePlanCompleted(plan: WorkoutPlan) {
    if (!user) return

    try {
      await updateDoc(
        doc(db, 'users', user.uid, 'workoutPlans', plan.id),
        {
          completed: !plan.completed,
        }
      )
    } catch (error) {
      console.error(error)
      setPlannerError('Unable to update plan status.')
    }
  }

  // COACH CHAT

  async function askAI(question?: string) {
    const message = (question ?? aiQuestion).trim()

    if (!message || aiLoading) return

    setAiLoading(true)
    setAiError('')
    setAiQuestion('')

    try {
      const response = await fetch('https://fitnexa-rho.vercel.app/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          history: chatMessages.slice(-20),
          profile: {
            age: fitnessProfile.age,
            experience: fitnessProfile.experience,
            workoutLocation: fitnessProfile.workoutLocation,
            fitnessInterest: fitnessProfile.fitnessInterest,
            activityLevel: fitnessProfile.activityLevel,
          },
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not reach Coach right now.')
      }

      setChatMessages((previous) => [
        ...previous,
        { role: 'user', text: message },
        {
          role: 'model',
          text: data.reply || 'Please try another question.',
        },
      ])
    } catch (error) {
      setAiQuestion(message)

      setAiError(
        error instanceof Error
          ? error.message
          : 'Unable to connect to Fitnexa Coach.'
      )
    } finally {
      setAiLoading(false)
    }
  }

  function startNewChat() {
    if (aiLoading) return

    setChatMessages([])
    setAiQuestion('')
    setAiError('')
  }

  // DASHBOARD DATA

  const today = getLocalDate()

  const todayActivity = activityHistory.find(
    (item) => item.date === today
  )

  const todayWorkouts = todayActivity?.workouts || 0
  const todayMinutes = todayActivity?.minutes || 0
  const todayWater = todayActivity?.water || 0

  const lastSevenDays = getLastSevenDays()

  const weeklyMinutes = lastSevenDays.map((day) => {
    const record = activityHistory.find(
      (item) => item.date === day.date
    )

    return {
      ...day,
      minutes: record?.minutes || 0,
      workouts: record?.workouts || 0,
    }
  })

  const maxWeeklyMinutes = Math.max(
    30,
    ...weeklyMinutes.map((day) => day.minutes)
  )

  const weeklyTotal = weeklyMinutes.reduce(
    (total, day) => total + day.minutes,
    0
  )

  const completedPlans = plans.filter(
    (plan) => plan.completed
  ).length

  const displayName = profileName.trim() || 'there'
  const firstName = displayName.split(/\s+/)[0]
  const planCompletionPercent =
    plans.length > 0 ? Math.round((completedPlans / plans.length) * 100) : 0

  const currentExercise = exercises[current]
  const CurrentExerciseIcon = currentExercise.Icon
  const timerProgress = currentExercise.duration
    ? time / currentExercise.duration
    : 0
  const timerStrokeOffset = TIMER_CIRCUMFERENCE * (1 - timerProgress)

  function renderAvatar(extraClass = '') {
    if (profileImage) {
      return (
        <img
          src={profileImage}
          alt={profileName || 'Your profile'}
          className={`avatar-circle ${extraClass}`}
        />
      )
    }
    return (
      <span className={`avatar-circle ${extraClass}`} aria-hidden="true">
        {getInitials(profileName)}
      </span>
    )
  }

  function renderWeeklyChart() {
    return (
      <figure className="surface-card">
        <div className="chart-header">
          <div>
            <span className="page-kicker">Last 7 days</span>
            <h3 className="tabular-nums">{weeklyTotal} minutes</h3>
            <p className="chart-subtitle">Total movement logged in Fitnexa</p>
          </div>
          <span className="icon-tile sage" aria-hidden="true">
            <TrendingUpIcon size={20} />
          </span>
        </div>

        <div className="weekly-chart" role="img" aria-label={`Weekly activity chart showing ${weeklyTotal} total minutes across the last 7 days`}>
          {weeklyMinutes.map((day) => {
            const height =
              day.minutes > 0
                ? Math.max(10, (day.minutes / maxWeeklyMinutes) * 100)
                : 5
            const isToday = day.date === today

            return (
              <div
                className={`chart-col ${isToday ? 'is-today' : ''} ${day.minutes > 0 ? 'has-value' : ''}`}
                key={day.date}
              >
                <span className="chart-val tabular-nums">{day.minutes}</span>
                <div className="chart-track">
                  <div
                    className="chart-bar"
                    style={{ height: `${height}%` }}
                  />
                </div>
                <span className="chart-day">{isToday ? 'Today' : day.label}</span>
              </div>
            )
          })}
        </div>

        <figcaption className="chart-caption">
          Minutes update automatically when you finish a guided workout session.
        </figcaption>
      </figure>
    )
  }

  // LOADING

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-wordmark">
          <BrandMark size={30} />
          <span>Fitnexa</span>
        </div>
        <div className="loading-bar" aria-hidden="true" />
        <p>Loading your routine...</p>
      </div>
    )
  }

  // LOGIN / SIGNUP

  if (!user) {
    return (
      <div className="auth-screen">
        <aside className="auth-visual" aria-label="Fitnexa editorial showcase">
          <img
            src={authEditorial}
            alt="Morning sunlight falling across wooden dumbbells, a rolled sage mat, and a water carafe"
          />
          <div className="auth-visual-top">
            <div className="auth-visual-brand">
              <BrandMark size={26} />
              <span>Fitnexa</span>
            </div>
          </div>
          <div className="auth-visual-copy">
            <h2>Small daily habits add up faster than you think.</h2>
            <p>
              Keep your workouts, water, meals, and weekly plans in one calm
              place built for real everyday schedules.
            </p>
          </div>
        </aside>

        <main className="auth-panel">
          <div className="auth-box">
            <div className="auth-mobile-brand">
              <BrandMark size={28} />
              <span>Fitnexa</span>
            </div>

            <div className="auth-header">
              <h1>
                {authMode === 'login'
                  ? 'Welcome back'
                  : authMode === 'signup'
                    ? 'Create your account'
                    : 'Reset your password'}
              </h1>
              <p>
                {authMode === 'login'
                  ? 'Sign in to continue your routine.'
                  : authMode === 'signup'
                    ? 'A few quick details help personalize your space.'
                    : 'Enter your email and we’ll send a reset link.'}
              </p>
            </div>

            <form className="auth-form" onSubmit={handleAuth}>
              {authMode === 'signup' && (
                <>
                  <div className="auth-section-label">About you</div>

                  <div className="field-group">
                    <label htmlFor="auth-name">Full name</label>
                    <input
                      id="auth-name"
                      name="name"
                      autoComplete="name"
                      placeholder="e.g. Deepak Kumar"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="field-row">
                    <div className="field-group">
                      <label htmlFor="auth-age">Age</label>
                      <input
                        id="auth-age"
                        name="age"
                        type="number"
                        inputMode="numeric"
                        placeholder="24"
                        min="13"
                        max="100"
                        value={signupProfile.age}
                        onChange={(e) =>
                          updateSignupProfile('age', e.target.value)
                        }
                        required
                      />
                    </div>
                    <div className="field-group">
                      <label htmlFor="auth-experience">Experience</label>
                      <select
                        id="auth-experience"
                        value={signupProfile.experience}
                        onChange={(e) =>
                          updateSignupProfile('experience', e.target.value)
                        }
                      >
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                      </select>
                    </div>
                  </div>

                  <div className="field-row">
                    <div className="field-group">
                      <label htmlFor="auth-height">Height (cm, optional)</label>
                      <input
                        id="auth-height"
                        type="number"
                        inputMode="decimal"
                        placeholder="170"
                        value={signupProfile.height}
                        onChange={(e) =>
                          updateSignupProfile('height', e.target.value)
                        }
                      />
                    </div>
                    <div className="field-group">
                      <label htmlFor="auth-weight">Weight (kg, optional)</label>
                      <input
                        id="auth-weight"
                        type="number"
                        inputMode="decimal"
                        placeholder="68"
                        value={signupProfile.weight}
                        onChange={(e) =>
                          updateSignupProfile('weight', e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="auth-section-label">Preferences</div>

                  <div className="field-row">
                    <div className="field-group">
                      <label htmlFor="auth-location">Where you train</label>
                      <select
                        id="auth-location"
                        value={signupProfile.workoutLocation}
                        onChange={(e) =>
                          updateSignupProfile('workoutLocation', e.target.value)
                        }
                      >
                        <option value="Home">Home</option>
                        <option value="Gym">Gym</option>
                        <option value="Both">Home &amp; Gym</option>
                      </select>
                    </div>
                    <div className="field-group">
                      <label htmlFor="auth-activity">Daily activity</label>
                      <select
                        id="auth-activity"
                        value={signupProfile.activityLevel}
                        onChange={(e) =>
                          updateSignupProfile('activityLevel', e.target.value)
                        }
                      >
                        <option value="Low">Light</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Active">Active</option>
                      </select>
                    </div>
                  </div>

                  <div className="field-group">
                    <label htmlFor="auth-interest">Primary focus</label>
                    <select
                      id="auth-interest"
                      value={signupProfile.fitnessInterest}
                      onChange={(e) =>
                        updateSignupProfile('fitnessInterest', e.target.value)
                      }
                    >
                      <option>General Fitness</option>
                      <option>Strength</option>
                      <option>Flexibility</option>
                      <option>Sports</option>
                      <option>Wellness</option>
                    </select>
                  </div>
                </>
              )}

              <div className="field-group">
                <label htmlFor="auth-email">Email address</label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="you@example.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                />
              </div>

              {authMode !== 'forgot' && (
                <div className="field-group">
                  <label htmlFor="auth-password">Password</label>
                  <div className="password-input-wrap">
                    <input
                      id="auth-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={
                        authMode === 'signup'
                          ? 'new-password'
                          : 'current-password'
                      }
                      placeholder={
                        authMode === 'signup'
                          ? 'At least 6 characters'
                          : 'Enter your password'
                      }
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      aria-pressed={showPassword}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="primary-button auth-submit"
                disabled={authLoading}
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'login'
                    ? 'Sign in'
                    : authMode === 'signup'
                      ? 'Create account'
                      : 'Send reset link'}
              </button>
            </form>

            {authMode !== 'forgot' && (
              <>
                <div className="auth-divider">
                  <span>or</span>
                </div>

                <button
                  type="button"
                  className="auth-google-button"
                  onClick={handleGoogleSignIn}
                  disabled={authLoading}
                >
                  <GoogleLogoIcon size={18} />
                  {authLoading ? 'Please wait...' : 'Continue with Google'}
                </button>
              </>
            )}

            {authMode === 'signup' && (
              <p className="auth-note">
                Height and weight are optional. Your profile stays private to your account.
              </p>
            )}

            {authError && (
              <div className="inline-alert error" role="alert">
                <AlertCircleIcon size={18} />
                <span>{authError}</span>
              </div>
            )}

            {authMessage && (
              <div className="inline-alert success" role="status">
                <CheckCircleIcon size={18} />
                <span>{authMessage}</span>
              </div>
            )}

            <div className="auth-links">
              {authMode === 'login' ? (
                <>
                  <button
                    type="button"
                    className="auth-link"
                    onClick={() => {
                      setAuthMode('signup')
                      setAuthError('')
                      setAuthMessage('')
                    }}
                  >
                    New to Fitnexa? Create an account
                  </button>

                  <button
                    type="button"
                    className="auth-link muted"
                    onClick={() => {
                      setAuthMode('forgot')
                      setAuthError('')
                      setAuthMessage('')
                    }}
                  >
                    Forgot password?
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="auth-link"
                  onClick={() => {
                    setAuthMode('login')
                    setAuthError('')
                    setAuthMessage('')
                  }}
                >
                  Back to sign in
                </button>
              )}
            </div>

            <p className="auth-footer">© 2026 Fitnexa</p>
          </div>
        </main>
      </div>
    )
  }

  // MAIN APPLICATION

  return (
    <div className="app">
      <header className="site-header">
        <div className="header-inner">
          <button
            type="button"
            className="brand-lockup"
            onClick={() => navigateTo('navigation')}
          >
            <BrandMark size={26} />
            <span>Fitnexa</span>
          </button>

          <nav className="desktop-nav" aria-label="Primary">
            {topNavOrder.map((id) => {
              const label =
                id === 'navigation'
                  ? 'Home'
                  : navItems.find((item) => item.id === id)?.title || id
              return (
                <button
                  key={id}
                  type="button"
                  className={`nav-pill ${page === id ? 'active' : ''}`}
                  aria-current={page === id ? 'page' : undefined}
                  onClick={() => navigateTo(id)}
                >
                  {label}
                </button>
              )
            })}
          </nav>

          <div className="header-right">
            <button
              type="button"
              className={`profile-chip ${page === 'profile' ? 'active' : ''}`}
              aria-current={page === 'profile' ? 'page' : undefined}
              onClick={() => navigateTo('profile')}
            >
              {renderAvatar()}
              <span className="profile-chip-name">
                {profileName || 'Profile'}
              </span>
            </button>

            <button
              type="button"
              className="logout-icon-btn"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOutIcon size={17} />
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {/* HOME HUB */}
        {page === 'navigation' && (
          <>
            <section className="home-greeting">
              <div>
                <span className="greeting-date">{formatReadableDate()}</span>
                <h1>
                  {getGreeting()}, {firstName}
                </h1>
                <p>
                  Move at a pace that feels good today. Pick a section below to check in or start something simple.
                </p>
              </div>
              <button
                type="button"
                className="primary-button"
                onClick={() => navigateTo('workouts')}
              >
                <PlayIcon size={14} />
                Start a workout
              </button>
            </section>

            <section className="today-strip" aria-label="Today at a glance">
              <div className="today-tile">
                <span className="icon-tile sage" aria-hidden="true">
                  <DumbbellIcon size={20} />
                </span>
                <div className="today-tile-content">
                  <div className="today-tile-value tabular-nums">{todayWorkouts}</div>
                  <div className="today-tile-label">Workouts today</div>
                </div>
              </div>

              <div className="today-tile">
                <span className="icon-tile warm" aria-hidden="true">
                  <ClockIcon size={20} />
                </span>
                <div className="today-tile-content">
                  <div className="today-tile-value tabular-nums">{todayMinutes} min</div>
                  <div className="today-tile-label">Active time</div>
                </div>
              </div>

              <div className="today-tile">
                <span className="icon-tile water" aria-hidden="true">
                  <DropletIcon size={20} />
                </span>
                <div className="today-tile-content">
                  <div className="today-tile-value tabular-nums">{todayWater}</div>
                  <div className="today-tile-label">Glasses of water</div>
                </div>
                <button
                  type="button"
                  className="quick-add-water"
                  onClick={() => changeWater(1)}
                  aria-label="Add one glass of water"
                  title="Add 1 glass"
                >
                  <PlusIcon size={16} />
                </button>
              </div>

              <div className="today-tile">
                <span className="icon-tile neutral" aria-hidden="true">
                  <CalendarIcon size={20} />
                </span>
                <div className="today-tile-content">
                  <div className="today-tile-value tabular-nums">{plans.length - completedPlans}</div>
                  <div className="today-tile-label">Upcoming plans</div>
                </div>
              </div>
            </section>

            <section>
              <div className="section-heading">
                <div>
                  <h2>Your spaces</h2>
                  <p>Everything you need for daily movement, meals, and tracking.</p>
                </div>
              </div>

              <div className="hub-grid">
                {navItems.map((item) => {
                  const IconComponent = item.Icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="hub-card"
                      onClick={() => navigateTo(item.id)}
                    >
                      <div className="hub-card-media">
                        <img src={item.image} alt={item.imageAlt} />
                      </div>
                      <div className="hub-card-body">
                        <div className="hub-card-title-row">
                          <span className="hub-card-title">
                            <IconComponent size={18} />
                            {item.title}
                          </span>
                          <ArrowUpRightIcon size={18} className="hub-card-arrow" />
                        </div>
                        <p>{item.description}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>
          </>
        )}

        {/* DASHBOARD */}
        {page === 'dashboard' && (
          <>
            <div className="page-header-card">
              <div className="page-header-copy">
                <span className="page-kicker">
                  <ActivityIcon size={14} />
                  Daily overview
                </span>
                <h1>Today’s snapshot</h1>
                <p>
                  {getGreeting()}, {firstName}. Here is how your movement, hydration, and saved plans look right now.
                </p>
              </div>
              <div className="page-header-media">
                <img
                  src={dashboardEditorial}
                  alt="Open notebook and cup of green tea in morning light"
                />
              </div>
            </div>

            <section className="page-section">
              <div className="section-heading">
                <div>
                  <h2>Today’s activity</h2>
                  <p>{formatReadableDate(today)}</p>
                </div>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <span className="icon-tile sage" aria-hidden="true">
                    <DumbbellIcon size={20} />
                  </span>
                  <div>
                    <div className="stat-card-value tabular-nums">{todayWorkouts}</div>
                    <div className="stat-card-label">Workouts finished</div>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="icon-tile warm" aria-hidden="true">
                    <ClockIcon size={20} />
                  </span>
                  <div>
                    <div className="stat-card-value tabular-nums">{todayMinutes}</div>
                    <div className="stat-card-label">Activity minutes</div>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="icon-tile water" aria-hidden="true">
                    <DropletIcon size={20} />
                  </span>
                  <div>
                    <div className="stat-card-value tabular-nums">{todayWater}</div>
                    <div className="stat-card-label">Glasses of water</div>
                  </div>
                </div>
              </div>
            </section>

            <section className="page-section">
              <div className="section-heading">
                <div>
                  <h2>Weekly rhythm</h2>
                  <p>How many minutes you’ve moved over the past week.</p>
                </div>
              </div>
              {renderWeeklyChart()}
            </section>

            <section className="page-section">
              <div className="section-heading">
                <div>
                  <h2>Quick actions</h2>
                  <p>Jump straight into your daily habits.</p>
                </div>
              </div>

              <div className="actions-grid">
                <button
                  type="button"
                  className="action-card"
                  onClick={() => navigateTo('workouts')}
                >
                  <span className="icon-tile sage" aria-hidden="true">
                    <DumbbellIcon size={20} />
                  </span>
                  <h3>Start workout</h3>
                  <p>Follow the 5-move full-body session.</p>
                  <span className="action-link">
                    Open <ArrowRightIcon size={15} />
                  </span>
                </button>

                <button
                  type="button"
                  className="action-card"
                  onClick={() => changeWater(1)}
                >
                  <span className="icon-tile water" aria-hidden="true">
                    <DropletIcon size={20} />
                  </span>
                  <h3>Log water</h3>
                  <p>Add one glass to today’s total.</p>
                  <span className="action-link">
                    Add glass <PlusIcon size={15} />
                  </span>
                </button>

                <button
                  type="button"
                  className="action-card"
                  onClick={() => navigateTo('nutrition')}
                >
                  <span className="icon-tile warm" aria-hidden="true">
                    <UtensilsIcon size={20} />
                  </span>
                  <h3>Meal ideas</h3>
                  <p>Simple, balanced everyday plates.</p>
                  <span className="action-link">
                    Browse <ArrowRightIcon size={15} />
                  </span>
                </button>

                <button
                  type="button"
                  className="action-card"
                  onClick={() => navigateTo('ai')}
                >
                  <span className="icon-tile neutral" aria-hidden="true">
                    <MessageCircleIcon size={20} />
                  </span>
                  <h3>Ask Coach</h3>
                  <p>Questions about movement or rest.</p>
                  <span className="action-link">
                    Open chat <ArrowRightIcon size={15} />
                  </span>
                </button>
              </div>
            </section>

            <section className="page-section">
              <div className="section-heading">
                <div>
                  <h2>Workout plans</h2>
                  <p>Overview of your saved personal schedule.</p>
                </div>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <span className="icon-tile neutral" aria-hidden="true">
                    <CalendarIcon size={20} />
                  </span>
                  <div>
                    <div className="stat-card-value tabular-nums">{plans.length}</div>
                    <div className="stat-card-label">Saved plans</div>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="icon-tile sage" aria-hidden="true">
                    <CheckCircleIcon size={20} />
                  </span>
                  <div>
                    <div className="stat-card-value tabular-nums">{completedPlans}</div>
                    <div className="stat-card-label">Marked complete</div>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="icon-tile warm" aria-hidden="true">
                    <ClipboardIcon size={20} />
                  </span>
                  <div>
                    <div className="stat-card-value tabular-nums">
                      {plans.length - completedPlans}
                    </div>
                    <div className="stat-card-label">Still upcoming</div>
                  </div>
                </div>
              </div>
            </section>

            <div className="note-card">
              <span className="icon-tile sage" aria-hidden="true">
                <HeartIcon size={20} />
              </span>
              <div>
                <h3>Consistency beats perfection</h3>
                <p>
                  A short walk, a quick stretch, and enough water still count. Rest days are part of the process too.
                </p>
              </div>
            </div>
          </>
        )}

        {/* WORKOUTS */}
        {page === 'workouts' && (
          <>
            <div className="page-header-card">
              <div className="page-header-copy">
                <span className="page-kicker">
                  <DumbbellIcon size={14} />
                  Guided &amp; custom
                </span>
                <h1>Workouts</h1>
                <p>
                  Start the gentle 5-move warm-up whenever you have a few minutes, or build your own schedule below.
                </p>
              </div>
              <div className="page-header-media">
                <img
                  src={workoutsEditorial}
                  alt="Sunlit home workout studio with wooden floor and dumbbells"
                />
              </div>
            </div>

            <section className="page-section">
              <div className="section-heading">
                <div>
                  <h2>Full-body movement</h2>
                  <p>About 3.5 minutes · take breaks whenever you need them.</p>
                </div>
              </div>

              <div className="workout-player">
                {!started && !completed && (
                  <>
                    <div className="player-icon-badge" aria-hidden="true">
                      <DumbbellIcon size={28} />
                    </div>
                    <h2>Ready to move?</h2>
                    <p>
                      Five simple bodyweight exercises with a built-in timer to guide you through each step.
                    </p>
                    <button
                      type="button"
                      className="primary-button"
                      onClick={startWorkout}
                    >
                      <PlayIcon size={15} />
                      Start workout
                    </button>
                  </>
                )}

                {started && (
                  <>
                    <span className="player-step-pill">
                      Exercise {current + 1} of {exercises.length}
                    </span>

                    <div className="player-icon-badge" aria-hidden="true">
                      <CurrentExerciseIcon size={28} />
                    </div>

                    <h2>{currentExercise.name}</h2>
                    <p>{currentExercise.description}</p>

                    <div className="timer-ring-wrap">
                      <svg
                        className="timer-ring-svg"
                        viewBox="0 0 176 176"
                        aria-hidden="true"
                      >
                        <circle
                          className="timer-ring-track"
                          cx="88"
                          cy="88"
                          r={TIMER_RADIUS}
                        />
                        <circle
                          className="timer-ring-progress"
                          cx="88"
                          cy="88"
                          r={TIMER_RADIUS}
                          strokeDasharray={TIMER_CIRCUMFERENCE}
                          strokeDashoffset={timerStrokeOffset}
                        />
                      </svg>
                      <div className="timer-ring-text">
                        <strong className="tabular-nums">{time}</strong>
                        <span>{paused ? 'paused' : 'seconds left'}</span>
                      </div>
                    </div>

                    <div className="timer-actions">
                      <button
                        type="button"
                        className="primary-button"
                        onClick={() => setPaused(!paused)}
                      >
                        {paused ? <PlayIcon size={14} /> : <PauseIcon size={14} />}
                        {paused ? 'Resume' : 'Pause'}
                      </button>

                      <button
                        type="button"
                        className="secondary-button"
                        onClick={nextExercise}
                      >
                        Skip
                        <ArrowRightIcon size={15} />
                      </button>

                      <button
                        type="button"
                        className="ghost-button"
                        onClick={resetWorkout}
                      >
                        End
                      </button>
                    </div>
                  </>
                )}

                {completed && (
                  <>
                    <div className="player-icon-badge" aria-hidden="true">
                      <CheckCircleIcon size={30} />
                    </div>
                    <h2>Session complete</h2>
                    <p>
                      Nice work showing up today. Grab a glass of water and give yourself a moment to cool down.
                    </p>
                    <button
                      type="button"
                      className="primary-button"
                      onClick={resetWorkout}
                    >
                      Done
                    </button>
                  </>
                )}
              </div>
            </section>

            <section className="page-section">
              <div className="section-heading">
                <div>
                  <h2>Exercise list</h2>
                  <p>The five moves included in this session.</p>
                </div>
              </div>

              <div className="exercise-list">
                {exercises.map((exercise, index) => {
                  const ExerciseIcon = exercise.Icon
                  const isActive = started && current === index
                  return (
                    <div
                      className={`exercise-row ${isActive ? 'is-current' : ''}`}
                      key={exercise.name}
                    >
                      <span className="icon-tile sage" aria-hidden="true">
                        <ExerciseIcon size={19} />
                      </span>
                      <div className="exercise-row-info">
                        <h3>
                          {index + 1}. {exercise.name}
                        </h3>
                        <p>{exercise.description}</p>
                      </div>
                      <span className="duration-badge tabular-nums">
                        {exercise.duration}s
                      </span>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="page-section">
              <div className="section-heading">
                <div>
                  <h2>Workout planner</h2>
                  <p>Build custom routines for the days ahead.</p>
                </div>
                <span className="count-pill tabular-nums">
                  {plans.length} {plans.length === 1 ? 'plan' : 'plans'} saved
                </span>
              </div>

              <form
                id="workout-planner-form"
                className="planner-form"
                onSubmit={saveWorkoutPlan}
              >
                <div className="planner-form-header">
                  <h3>{editingPlanId ? 'Edit workout plan' : 'New workout plan'}</h3>
                  <p>Add a title, date, and as many exercises as you like.</p>
                </div>

                <div className="field-row">
                  <div className="field-group">
                    <label htmlFor="planner-name">Plan name</label>
                    <input
                      id="planner-name"
                      type="text"
                      placeholder="e.g. Morning stretch & walk"
                      value={plannerName}
                      onChange={(event) =>
                        setPlannerName(event.target.value)
                      }
                      maxLength={60}
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="planner-date">Workout date</label>
                    <input
                      id="planner-date"
                      type="date"
                      value={plannerDate}
                      onChange={(event) =>
                        setPlannerDate(event.target.value)
                      }
                      required
                    />
                  </div>
                </div>

                <div className="planner-exercise-header">
                  <h4>Exercises</h4>
                  <span className="count-pill tabular-nums">
                    {plannerExercises.length}{' '}
                    {plannerExercises.length === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <div className="planner-exercise-list">
                  {plannerExercises.map((exercise, index) => (
                    <div
                      className="planner-exercise-row"
                      key={exercise.id}
                    >
                      <span className="planner-exercise-index tabular-nums">
                        {index + 1}
                      </span>

                      <input
                        type="text"
                        aria-label={`Exercise ${index + 1} name`}
                        placeholder="Exercise name"
                        value={exercise.name}
                        onChange={(event) =>
                          updatePlannerExercise(
                            exercise.id,
                            'name',
                            event.target.value
                          )
                        }
                        maxLength={80}
                      />

                      <div className="planner-duration-input">
                        <input
                          type="number"
                          aria-label={`Exercise ${index + 1} duration in minutes`}
                          min="1"
                          max="60"
                          value={exercise.duration}
                          onChange={(event) =>
                            updatePlannerExercise(
                              exercise.id,
                              'duration',
                              event.target.value
                            )
                          }
                        />
                        <span>min</span>
                      </div>

                      <button
                        type="button"
                        className="icon-remove-btn"
                        onClick={() => removePlannerExercise(exercise.id)}
                        aria-label={`Remove exercise ${index + 1}`}
                        disabled={plannerExercises.length === 1}
                      >
                        <XIcon size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  className="add-row-button"
                  onClick={addPlannerExercise}
                >
                  <PlusIcon size={16} />
                  Add another exercise
                </button>

                {plannerError && (
                  <div className="inline-alert error" role="alert">
                    <AlertCircleIcon size={18} />
                    <span>{plannerError}</span>
                  </div>
                )}

                <div className="planner-form-actions">
                  <button
                    type="submit"
                    className="primary-button"
                    disabled={plannerSaving}
                  >
                    {plannerSaving
                      ? 'Saving...'
                      : editingPlanId
                        ? 'Save changes'
                        : 'Save workout plan'}
                  </button>

                  {editingPlanId && (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={resetPlannerForm}
                    >
                      Cancel edit
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="page-section">
              <div className="section-heading">
                <div>
                  <h2>Saved plans</h2>
                  <p>Check them off as you finish them.</p>
                </div>
              </div>

              {plans.length === 0 ? (
                <div className="empty-state">
                  <span className="icon-tile neutral" aria-hidden="true">
                    <CalendarIcon size={22} />
                  </span>
                  <h3>No plans saved yet</h3>
                  <p>Use the form above to schedule your first workout.</p>
                </div>
              ) : (
                <div className="saved-plans-grid">
                  {plans.map((plan) => {
                    const totalMinutes = plan.exercises.reduce(
                      (total, exercise) =>
                        total + Number(exercise.duration || 0),
                      0
                    )

                    return (
                      <article
                        className={`plan-card ${plan.completed ? 'is-completed' : ''}`}
                        key={plan.id}
                      >
                        <div className="plan-card-top">
                          <div>
                            <span className="plan-date-label">
                              <CalendarIcon size={13} />
                              {formatReadableDate(plan.date)}
                            </span>
                            <h3>{plan.name}</h3>
                          </div>

                          <span
                            className={`status-pill ${plan.completed ? 'done' : 'upcoming'}`}
                          >
                            {plan.completed && <CheckIcon size={13} />}
                            {plan.completed ? 'Done' : 'Planned'}
                          </span>
                        </div>

                        <div className="plan-meta">
                          <span>
                            <DumbbellIcon size={14} />
                            {plan.exercises.length}{' '}
                            {plan.exercises.length === 1 ? 'move' : 'moves'}
                          </span>
                          <span>
                            <ClockIcon size={14} />
                            {totalMinutes} min total
                          </span>
                        </div>

                        <div className="plan-exercises">
                          {plan.exercises.map((exercise) => (
                            <div className="plan-exercise-item" key={exercise.id}>
                              <span>{exercise.name}</span>
                              <span className="tabular-nums">
                                {exercise.duration} min
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="plan-actions">
                          <button
                            type="button"
                            className={
                              plan.completed
                                ? 'secondary-button'
                                : 'primary-button'
                            }
                            onClick={() => togglePlanCompleted(plan)}
                          >
                            <CheckIcon size={14} />
                            {plan.completed ? 'Undo' : 'Mark done'}
                          </button>

                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() => editWorkoutPlan(plan)}
                          >
                            <EditIcon size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            className="danger-button"
                            onClick={() => deleteWorkoutPlan(plan.id)}
                          >
                            <TrashIcon size={14} />
                            Delete
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {/* NUTRITION */}
        {page === 'nutrition' && (
          <>
            <div className="page-header-card">
              <div className="page-header-copy">
                <span className="page-kicker">
                  <UtensilsIcon size={14} />
                  Fuel &amp; hydration
                </span>
                <h1>Nutrition</h1>
                <p>
                  Keep track of your water and browse straightforward, balanced meal ideas that fit normal home kitchens.
                </p>
              </div>
              <div className="page-header-media">
                <img
                  src={nutritionEditorial}
                  alt="Warm oatmeal bowl with fresh berries and water glass in sunlight"
                />
              </div>
            </div>

            <section className="page-section">
              <div className="hydration-card">
                <div className="hydration-main">
                  <div className="hydration-heading">
                    <span className="icon-tile water" aria-hidden="true">
                      <DropletIcon size={20} />
                    </span>
                    <span>Daily hydration</span>
                  </div>

                  <div className="hydration-count tabular-nums">
                    {water}
                    <small>
                      {water === 1 ? 'glass logged' : 'glasses logged'}
                      {water >= DAILY_WATER_GOAL ? ' · daily guide reached' : ` of ${DAILY_WATER_GOAL}`}
                    </small>
                  </div>

                  <div
                    className="hydration-glasses"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={DAILY_WATER_GOAL}
                    aria-valuenow={Math.min(water, DAILY_WATER_GOAL)}
                    aria-label="Daily water progress"
                  >
                    {Array.from({ length: DAILY_WATER_GOAL }, (_, i) => (
                      <span
                        key={i}
                        className={`glass-dot ${i < water ? 'filled' : ''}`}
                      />
                    ))}
                  </div>

                  <p className="hydration-copy">
                    Keep a glass or bottle nearby and sip steadily through the day.
                  </p>
                </div>

                <div className="hydration-actions">
                  <button
                    type="button"
                    className="primary-button water-btn"
                    onClick={() => changeWater(1)}
                  >
                    <PlusIcon size={16} />
                    Add glass
                  </button>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => changeWater(-1)}
                    disabled={water === 0}
                  >
                    <MinusIcon size={16} />
                    Remove
                  </button>
                </div>
              </div>
            </section>

            <section className="page-section">
              <div className="section-heading">
                <div>
                  <h2>Meal ideas</h2>
                  <p>Simple options you can swap based on what’s at home.</p>
                </div>
              </div>

              <div className="meal-tabs" role="tablist" aria-label="Meal categories">
                {(Object.keys(meals) as (keyof typeof meals)[]).map((meal) => (
                  <button
                    key={meal}
                    type="button"
                    role="tab"
                    aria-selected={mealTab === meal}
                    className={`meal-tab ${mealTab === meal ? 'active' : ''}`}
                    onClick={() => setMealTab(meal)}
                  >
                    {meal}
                  </button>
                ))}
              </div>

              <div className="meal-grid" role="tabpanel">
                {meals[mealTab].map((meal) => {
                  const MealIcon = meal.Icon
                  return (
                    <div className="meal-card" key={meal.name}>
                      <span className="icon-tile sage" aria-hidden="true">
                        <MealIcon size={20} />
                      </span>
                      <h3>{meal.name}</h3>
                      <span>{meal.tag}</span>
                    </div>
                  )
                })}
              </div>

              <p className="wellness-note">
                These are everyday inspiration ideas rather than a strict diet plan. Choose meals that feel nourishing and practical for you.
              </p>
            </section>
          </>
        )}

        {/* COACH */}
        {page === 'ai' && (
          <>
            <div className="page-header-card">
              <div className="page-header-copy">
                <span className="page-kicker">
                  <MessageCircleIcon size={14} />
                  Wellness Q&amp;A
                </span>
                <h1>Coach</h1>
                <p>
                  Ask anything about beginner routines, stretching, hydration, recovery, or building habits that actually stick.
                </p>
              </div>
              <div className="page-header-media">
                <img
                  src={coachEditorial}
                  alt="Smiling fitness coach stretching on a cork yoga mat in morning sunlight"
                />
              </div>
            </div>

            <div className="coach-shell">
              <div className="coach-header">
                <div className="coach-identity">
                  <div className="coach-avatar">
                    <img src={coachEditorial} alt="" />
                  </div>
                  <div>
                    <h2>Fitnexa Coach</h2>
                    <p>Everyday fitness &amp; wellness assistant</p>
                  </div>
                </div>

                <div className="coach-header-actions">
                  <span className="status-dot-pill">
                    <span className="status-dot" aria-hidden="true" />
                    Ready
                  </span>

                  {chatMessages.length > 0 && (
                    <button
                      type="button"
                      className="secondary-button"
                      style={{ minHeight: '34px', padding: '0 12px', fontSize: '0.8rem' }}
                      onClick={startNewChat}
                      disabled={aiLoading}
                    >
                      New chat
                    </button>
                  )}
                </div>
              </div>

              <div className="coach-body">
                {chatMessages.length === 0 && !aiLoading && (
                  <>
                    <div className="coach-welcome">
                      <h3>Hi {firstName}, what’s on your mind today?</h3>
                      <p>
                        I can help you plan an easy workout, talk through rest days, or suggest simple balanced meals based on your profile.
                      </p>
                    </div>

                    <div>
                      <div className="coach-prompts-label">Try asking</div>
                      <div className="coach-prompts">
                        {suggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            className="coach-prompt-chip"
                            onClick={() => askAI(suggestion)}
                            disabled={aiLoading}
                          >
                            <span>{suggestion}</span>
                            <ArrowRightIcon size={16} />
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {(chatMessages.length > 0 || aiLoading) && (
                  <div className="chat-thread" aria-live="polite">
                    {chatMessages.map((message, index) => (
                      <div
                        key={index}
                        className={`chat-row ${
                          message.role === 'user' ? 'from-user' : 'from-model'
                        }`}
                      >
                        <div className="chat-bubble">
                          <span className="chat-author">
                            {message.role === 'user' ? 'You' : 'Coach'}
                          </span>
                          <p>{message.text}</p>
                        </div>
                      </div>
                    ))}

                    {aiLoading && (
                      <div className="chat-row from-model">
                        <div className="chat-bubble">
                          <span className="chat-author">Coach</span>
                          <div className="typing-dots" aria-label="Coach is typing">
                            <span />
                            <span />
                            <span />
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                )}

                {aiError && (
                  <div className="inline-alert error" role="alert">
                    <AlertCircleIcon size={18} />
                    <span>{aiError}</span>
                  </div>
                )}
              </div>

              <div className="coach-composer">
                <form
                  className="ai-chat-form"
                  onSubmit={(event) => {
                    event.preventDefault()
                    askAI()
                  }}
                >
                  <label htmlFor="coach-input" className="visually-hidden">
                    Ask Fitnexa Coach a question
                  </label>
                  <input
                    id="coach-input"
                    placeholder="Ask about workouts, meals, hydration..."
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    disabled={aiLoading}
                  />

                  <button
                    type="submit"
                    className="send-button"
                    aria-label="Send message"
                    disabled={aiLoading || !aiQuestion.trim()}
                  >
                    <SendIcon size={18} />
                  </button>
                </form>

                <p className="coach-disclaimer">
                  Automated guidance for general wellness only — not medical advice.
                </p>
              </div>
            </div>
          </>
        )}

        {/* PROGRESS */}
        {page === 'progress' && (
          <>
            <div className="page-header-card">
              <div className="page-header-copy">
                <span className="page-kicker">
                  <TrendingUpIcon size={14} />
                  Your journey
                </span>
                <h1>Progress</h1>
                <p>
                  Every short session counts. Here’s your cumulative movement and consistency over the last week.
                </p>
              </div>
              <div className="page-header-media">
                <img
                  src={progressEditorial}
                  alt="Running shoes on a sunlit brick garden path"
                />
              </div>
            </div>

            <section className="page-section">
              <div className="stats-grid">
                <div className="stat-card">
                  <span className="icon-tile sage" aria-hidden="true">
                    <AwardIcon size={20} />
                  </span>
                  <div>
                    <div className="stat-card-value tabular-nums">
                      {completedWorkouts}
                    </div>
                    <div className="stat-card-label">Completed workouts</div>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="icon-tile warm" aria-hidden="true">
                    <ClockIcon size={20} />
                  </span>
                  <div>
                    <div className="stat-card-value tabular-nums">
                      {workoutMinutes}
                    </div>
                    <div className="stat-card-label">Total workout minutes</div>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="icon-tile water" aria-hidden="true">
                    <DropletIcon size={20} />
                  </span>
                  <div>
                    <div className="stat-card-value tabular-nums">{water}</div>
                    <div className="stat-card-label">Total water glasses</div>
                  </div>
                </div>
              </div>
            </section>

            <section className="page-section">{renderWeeklyChart()}</section>

            <section className="page-section">
              <div className="surface-card">
                <div className="chart-header" style={{ marginBlockEnd: '6px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem' }}>Planner completion</h3>
                    <p className="chart-subtitle">
                      {plans.length === 0
                        ? 'Create a workout plan to start tracking completions.'
                        : `${completedPlans} of ${plans.length} saved plans completed (${planCompletionPercent}%).`}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => navigateTo('workouts')}
                  >
                    Open planner
                  </button>
                </div>
                <div
                  className="plan-progress-bar"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={planCompletionPercent}
                  aria-label="Workout plan completion percentage"
                >
                  <div
                    className="plan-progress-fill"
                    style={{ width: `${planCompletionPercent}%` }}
                  />
                </div>
              </div>
            </section>

            <div className="note-card">
              <span className="icon-tile sage" aria-hidden="true">
                <HeartIcon size={20} />
              </span>
              <div>
                <h3>Keep showing up</h3>
                <p>
                  Real progress is built quietly on ordinary days. Choose movement that leaves you feeling better afterward.
                </p>
              </div>
            </div>
          </>
        )}

        {/* PROFILE */}
        {page === 'profile' && (
          <>
            <div className="page-header-card">
              <div className="page-header-copy">
                <span className="page-kicker">
                  <UserIcon size={14} />
                  Account
                </span>
                <h1>Profile</h1>
                <p>
                  Manage your photo, basic details, and how you like to train.
                </p>
              </div>
              <div className="page-header-media">
                <img
                  src={profileEditorial}
                  alt="Neatly folded oatmeal and sage towels on a warm wooden bench"
                />
              </div>
            </div>

            <div className="profile-layout">
              <aside className="profile-sidebar">
                <div className="profile-photo-ring">
                  {profileImage ? (
                    <img src={profileImage} alt="Your profile" />
                  ) : (
                    <span>{getInitials(profileName)}</span>
                  )}
                </div>

                <div>
                  <h2>{profileName || 'Fitnexa Member'}</h2>
                  <p className="profile-email">{user.email}</p>
                </div>

                <div className="profile-photo-actions">
                  <label
                    htmlFor="profile-photo-input"
                    className="profile-upload-btn"
                  >
                    <CameraIcon size={16} />
                    {imageUploading ? 'Uploading...' : 'Change photo'}
                  </label>

                  <input
                    id="profile-photo-input"
                    type="file"
                    accept="image/*"
                    onChange={handleProfileImage}
                    disabled={imageUploading}
                    hidden
                  />

                  {profileImage && (
                    <button
                      type="button"
                      className="profile-remove-link"
                      onClick={removeProfileImage}
                      disabled={imageUploading}
                    >
                      Remove photo
                    </button>
                  )}
                </div>
              </aside>

              <section className="profile-details-card">
                <div className="profile-details-header">
                  <h2>Personal details</h2>
                  {!editingProfile && (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setEditingProfile(true)}
                    >
                      <EditIcon size={15} />
                      Edit
                    </button>
                  )}
                </div>

                {editingProfile ? (
                  <div className="profile-edit-form">
                    <div className="field-group">
                      <label htmlFor="profile-name">Full name</label>
                      <input
                        id="profile-name"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        placeholder="Your name"
                      />
                    </div>

                    <div className="field-row">
                      <div className="field-group">
                        <label htmlFor="profile-age">Age</label>
                        <input
                          id="profile-age"
                          type="number"
                          min="13"
                          max="100"
                          value={fitnessProfile.age}
                          onChange={(e) =>
                            setFitnessProfile((p) => ({
                              ...p,
                              age: e.target.value,
                            }))
                          }
                          placeholder="24"
                        />
                      </div>

                      <div className="field-group">
                        <label htmlFor="profile-experience">Experience</label>
                        <select
                          id="profile-experience"
                          value={fitnessProfile.experience}
                          onChange={(e) =>
                            setFitnessProfile((p) => ({
                              ...p,
                              experience: e.target.value,
                            }))
                          }
                        >
                          <option>Beginner</option>
                          <option>Intermediate</option>
                          <option>Advanced</option>
                        </select>
                      </div>
                    </div>

                    <div className="field-row">
                      <div className="field-group">
                        <label htmlFor="profile-height">Height (cm)</label>
                        <input
                          id="profile-height"
                          type="number"
                          value={fitnessProfile.height}
                          onChange={(e) =>
                            setFitnessProfile((p) => ({
                              ...p,
                              height: e.target.value,
                            }))
                          }
                          placeholder="Optional"
                        />
                      </div>

                      <div className="field-group">
                        <label htmlFor="profile-weight">Weight (kg)</label>
                        <input
                          id="profile-weight"
                          type="number"
                          value={fitnessProfile.weight}
                          onChange={(e) =>
                            setFitnessProfile((p) => ({
                              ...p,
                              weight: e.target.value,
                            }))
                          }
                          placeholder="Optional"
                        />
                      </div>
                    </div>

                    <div className="field-row">
                      <div className="field-group">
                        <label htmlFor="profile-location">Workout location</label>
                        <select
                          id="profile-location"
                          value={fitnessProfile.workoutLocation}
                          onChange={(e) =>
                            setFitnessProfile((p) => ({
                              ...p,
                              workoutLocation: e.target.value,
                            }))
                          }
                        >
                          <option>Home</option>
                          <option>Gym</option>
                          <option>Both</option>
                        </select>
                      </div>

                      <div className="field-group">
                        <label htmlFor="profile-activity">Daily activity</label>
                        <select
                          id="profile-activity"
                          value={fitnessProfile.activityLevel}
                          onChange={(e) =>
                            setFitnessProfile((p) => ({
                              ...p,
                              activityLevel: e.target.value,
                            }))
                          }
                        >
                          <option>Low</option>
                          <option>Moderate</option>
                          <option>Active</option>
                        </select>
                      </div>
                    </div>

                    <div className="field-group">
                      <label htmlFor="profile-interest">Primary focus</label>
                      <select
                        id="profile-interest"
                        value={fitnessProfile.fitnessInterest}
                        onChange={(e) =>
                          setFitnessProfile((p) => ({
                            ...p,
                            fitnessInterest: e.target.value,
                          }))
                        }
                      >
                        <option>General Fitness</option>
                        <option>Strength</option>
                        <option>Flexibility</option>
                        <option>Sports</option>
                        <option>Wellness</option>
                      </select>
                    </div>

                    <div className="profile-edit-actions">
                      <button
                        type="button"
                        className="primary-button"
                        onClick={saveProfile}
                      >
                        Save changes
                      </button>

                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => setEditingProfile(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <dl className="profile-dl">
                    <div className="profile-dl-row">
                      <dt>Name</dt>
                      <dd className={profileName ? '' : 'muted'}>
                        {profileName || 'Not added'}
                      </dd>
                    </div>
                    <div className="profile-dl-row">
                      <dt>Age</dt>
                      <dd className={fitnessProfile.age ? '' : 'muted'}>
                        {fitnessProfile.age || 'Not added'}
                      </dd>
                    </div>
                    <div className="profile-dl-row">
                      <dt>Height</dt>
                      <dd className={fitnessProfile.height ? '' : 'muted'}>
                        {fitnessProfile.height
                          ? `${fitnessProfile.height} cm`
                          : 'Not added'}
                      </dd>
                    </div>
                    <div className="profile-dl-row">
                      <dt>Weight</dt>
                      <dd className={fitnessProfile.weight ? '' : 'muted'}>
                        {fitnessProfile.weight
                          ? `${fitnessProfile.weight} kg`
                          : 'Not added'}
                      </dd>
                    </div>
                    <div className="profile-dl-row">
                      <dt>Experience</dt>
                      <dd>{fitnessProfile.experience}</dd>
                    </div>
                    <div className="profile-dl-row">
                      <dt>Workout location</dt>
                      <dd>{fitnessProfile.workoutLocation}</dd>
                    </div>
                    <div className="profile-dl-row">
                      <dt>Primary focus</dt>
                      <dd>{fitnessProfile.fitnessInterest}</dd>
                    </div>
                    <div className="profile-dl-row">
                      <dt>Daily activity</dt>
                      <dd>{fitnessProfile.activityLevel}</dd>
                    </div>
                  </dl>
                )}

                <div className="profile-signout-row">
                  <p>Signed in as {user.email}</p>
                  <button
                    type="button"
                    className="danger-button"
                    onClick={handleLogout}
                  >
                    <LogOutIcon size={15} />
                    Sign out
                  </button>
                </div>
              </section>
            </div>
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <BrandMark size={20} />
            <span>Fitnexa</span>
          </div>
          <span>Everyday movement, hydration, and steady progress.</span>
          <span>© 2026 Fitnexa</span>
        </div>
      </footer>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <button
          type="button"
          className={`mobile-nav-item ${page === 'navigation' ? 'active' : ''}`}
          aria-current={page === 'navigation' ? 'page' : undefined}
          onClick={() => navigateTo('navigation')}
        >
          <HomeIcon size={20} />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-item ${page === 'workouts' ? 'active' : ''}`}
          aria-current={page === 'workouts' ? 'page' : undefined}
          onClick={() => navigateTo('workouts')}
        >
          <DumbbellIcon size={20} />
          <span>Workouts</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-item ${page === 'nutrition' ? 'active' : ''}`}
          aria-current={page === 'nutrition' ? 'page' : undefined}
          onClick={() => navigateTo('nutrition')}
        >
          <UtensilsIcon size={20} />
          <span>Nutrition</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-item ${page === 'ai' ? 'active' : ''}`}
          aria-current={page === 'ai' ? 'page' : undefined}
          onClick={() => navigateTo('ai')}
        >
          <MessageCircleIcon size={20} />
          <span>Coach</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-item ${page === 'progress' || page === 'dashboard' ? 'active' : ''}`}
          aria-current={page === 'progress' ? 'page' : undefined}
          onClick={() => navigateTo('progress')}
        >
          <TrendingUpIcon size={20} />
          <span>Progress</span>
        </button>
      </nav>
    </div>
  )
}

export default App
