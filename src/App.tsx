import { Capacitor } from '@capacitor/core'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'

import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
} from 'firebase/auth'
import {
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from 'react'
import './App.css'

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User,
} from 'firebase/auth'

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

import { auth, db } from './firebase'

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
    number: '00',
    icon: '📊',
    title: 'DASHBOARD',
    subtitle: 'Track • Review • Grow',
    description: 'Your daily activity overview',
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1000',
  },
  {
    id: 'workouts' as const,
    number: '01',
    icon: '🏋️',
    title: 'WORKOUTS',
    subtitle: 'Train • Move • Improve',
    description: 'Explore exercises and movement',
    image:
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1000',
  },
  {
    id: 'nutrition' as const,
    number: '02',
    icon: '🥗',
    title: 'NUTRITION',
    subtitle: 'Eat • Nourish • Enjoy',
    description: 'Discover balanced meal ideas',
    image:
      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1000',
  },
  {
    id: 'ai' as const,
    number: '03',
    icon: '🤖',
    title: 'AI TRAINER',
    subtitle: 'Ask • Learn • Grow',
    description: 'Your intelligent fitness assistant',
    image:
      'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1000',
  },
  {
    id: 'progress' as const,
    number: '04',
    icon: '📈',
    title: 'PROGRESS',
    subtitle: 'Track • Celebrate • Continue',
    description: 'Explore your activity journey',
    image:
      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1000',
  },
  {
    id: 'profile' as const,
    number: '05',
    icon: '👤',
    title: 'MY PROFILE',
    subtitle: 'Your account • Your settings',
    description: 'Manage your personal information',
    image:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000',
  },
]

const exercises = [
  {
    name: 'March in Place',
    duration: 40,
    description: 'Walk gently in one place.',
    icon: '🚶',
  },
  {
    name: 'Bodyweight Squats',
    duration: 30,
    description: 'Do comfortable bodyweight squats.',
    icon: '🏋️',
  },
  {
    name: 'Wall Push-ups',
    duration: 30,
    description: 'Practice gentle wall push-ups.',
    icon: '💪',
  },
  {
    name: 'Standing Side Steps',
    duration: 40,
    description: 'Step gently from side to side.',
    icon: '↔️',
  },
  {
    name: 'Cool Down',
    duration: 60,
    description: 'Relax and breathe slowly.',
    icon: '🧘',
  },
]

const meals = {
  Breakfast: [
    'Oatmeal with milk and fruit',
    'Egg with whole wheat bread',
    'Yogurt with banana',
  ],
  Lunch: [
    'Rice with vegetables',
    'Roti with daal',
    'Chicken with salad',
  ],
  Dinner: [
    'Roti with vegetables',
    'Rice with lentils',
    'Chicken with vegetables',
  ],
  Snacks: [
    'Fresh seasonal fruit',
    'Yogurt',
    'Nuts',
  ],
}

const suggestions = [
  'Suggest beginner-friendly exercises',
  'How can I stay hydrated?',
  'Explain the importance of rest',
  'Give me some balanced meal ideas',
]

function getLocalDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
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

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const [authMode, setAuthMode] = useState<AuthMode>('login')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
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
    const today = getLocalDate()

    setActivityHistory((previous) => {
      const existing = previous.find((item) => item.date === today)

      if (existing) {
        return previous.map((item) =>
          item.date === today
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
          date: today,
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

  function openPage(target: Exclude<Page, 'navigation'>) {
    setPage(target)
    setEditingProfile(false)
  }

  function backToNavigation() {
    setPage('navigation')
    setEditingProfile(false)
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

  // AI TRAINER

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
        throw new Error(data.error || 'AI request failed.')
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
          : 'Unable to connect to FITNEXA AI.'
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

  // LOADING

  if (loading) {
    return (
      <div className="auth-screen">
        <div className="loading-logo">FITNEXA</div>
        <p>Preparing your fitness world...</p>
      </div>
    )
  }

  // LOGIN / SIGNUP

  if (!user) {
    return (
      <div className="auth-screen">
        <div className="auth-box">
          <div className="auth-logo">FITNEXA</div>

          <p className="auth-tagline">
            Your Fitness. Your Lifestyle. Your Future.
          </p>

          <h2 className="auth-heading">
            {authMode === 'login'
              ? 'Welcome Back!'
              : authMode === 'signup'
                ? 'Create Account'
                : 'Reset Password'}
          </h2>

          <form className="auth-form" onSubmit={handleAuth}>
            {authMode === 'signup' && (
              <>
                <h3>Personal Information</h3>

                <input
                  placeholder="Your Full Name"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  required
                />

                <input
                  type="number"
                  placeholder="Age"
                  min="13"
                  max="100"
                  value={signupProfile.age}
                  onChange={(e) =>
                    updateSignupProfile('age', e.target.value)
                  }
                  required
                />

                <input
                  type="number"
                  placeholder="Height in cm (optional)"
                  value={signupProfile.height}
                  onChange={(e) =>
                    updateSignupProfile('height', e.target.value)
                  }
                />

                <input
                  type="number"
                  placeholder="Weight in kg (optional)"
                  value={signupProfile.weight}
                  onChange={(e) =>
                    updateSignupProfile('weight', e.target.value)
                  }
                />

                <h3>Fitness Preferences</h3>

                <select
                  value={signupProfile.experience}
                  onChange={(e) =>
                    updateSignupProfile('experience', e.target.value)
                  }
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>

                <select
                  value={signupProfile.workoutLocation}
                  onChange={(e) =>
                    updateSignupProfile('workoutLocation', e.target.value)
                  }
                >
                  <option value="Home">Home Workouts</option>
                  <option value="Gym">Gym Workouts</option>
                  <option value="Both">Home and Gym</option>
                </select>

                <select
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

                <select
                  value={signupProfile.activityLevel}
                  onChange={(e) =>
                    updateSignupProfile('activityLevel', e.target.value)
                  }
                >
                  <option value="Low">Low Daily Activity</option>
                  <option value="Moderate">Moderate Daily Activity</option>
                  <option value="Active">Active Daily Routine</option>
                </select>
              </>
            )}

            <input
              type="email"
              placeholder="Email Address"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              required
            />

            {authMode !== 'forgot' && (
              <input
                type="password"
                placeholder="Password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                required
                minLength={6}
              />
            )}

            <button className="auth-submit" disabled={authLoading}>
              {authLoading
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Login'
                  : authMode === 'signup'
                    ? 'Create Account'
                    : 'Send Reset Link'}
            </button>
          </form>

          {authMode !== 'forgot' && (
            <>
              <div className="auth-divider">
                <span>OR CONTINUE WITH</span>
              </div>

              <button
                type="button"
                className="auth-google-button"
                onClick={handleGoogleSignIn}
                disabled={authLoading}
              >
                <span className="google-icon">G</span>
                {authLoading ? 'Please wait...' : 'Continue with Google'}
              </button>
            </>
          )}

          {authMode === 'signup' && (
            <p className="auth-note">
              Height and weight are optional. Your information is saved
              privately.
            </p>
          )}

          {authError && <p className="auth-error">{authError}</p>}
          {authMessage && <p className="auth-success">{authMessage}</p>}

          {authMode === 'login' ? (
            <>
              <button
                className="auth-link"
                onClick={() => {
                  setAuthMode('signup')
                  setAuthError('')
                  setAuthMessage('')
                }}
              >
                Don't have an account? Sign Up
              </button>

              <button
                className="auth-link"
                onClick={() => {
                  setAuthMode('forgot')
                  setAuthError('')
                  setAuthMessage('')
                }}
              >
                Forgot Password?
              </button>
            </>
          ) : (
            <button
              className="auth-link"
              onClick={() => {
                setAuthMode('login')
                setAuthError('')
                setAuthMessage('')
              }}
            >
              Back to Login
            </button>
          )}

          <p className="auth-footer">© 2026 FITNEXA</p>
        </div>
      </div>
    )
  }

  // MAIN APPLICATION

  return (
    <div className="app">
      {page === 'navigation' ? (
        <section className="navigation-screen">
          <header className="navigation-topbar">
            <div className="brand">
              FITNEXA<span>®</span>
              <small>YOUR FITNESS UNIVERSE</small>
            </div>

            <div className="navigation-user">
              {profileImage ? (
                <img src={profileImage} alt="Profile" />
              ) : (
                <span>👤</span>
              )}

              <span>{profileName || 'Athlete'}</span>

              <button onClick={handleLogout}>Logout ↗</button>
            </div>
          </header>

          <div className="navigation-heading">
            <span className="eyebrow">
              WELCOME TO YOUR FITNESS WORLD
            </span>

            <h1>
              CHOOSE YOUR <strong>DESTINATION.</strong>
            </h1>

            <p>
              Your personal fitness universe. Select a destination to
              explore.
            </p>
          </div>

          <div className="universe">
            <div className="universe-ring ring-one" />
            <div className="universe-ring ring-two" />
            <div className="universe-ring ring-three" />

            <div className="universe-core">
              <div className="core-symbol">✦</div>
              <h2>FITNEXA</h2>
              <span>FITNESS UNIVERSE</span>
              <div className="core-line" />
              <small>EXPLORE YOUR POTENTIAL</small>
            </div>

            <div className="destination-grid">
              {navItems.map((item, index) => (
                <button
                  key={item.id}
                  className={`destination-card destination-${index + 1}`}
                  onClick={() => openPage(item.id)}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="destination-image"
                  />

                  <div className="destination-shade" />

                  <div className="destination-number">
                    {item.number}
                  </div>

                  <div className="destination-arrow">↗</div>

                  <div className="destination-info">
                    <span className="destination-icon">
                      {item.icon}
                    </span>

                    <h2>{item.title}</h2>
                    <p>{item.subtitle}</p>

                    <span className="destination-description">
                      {item.description}
                    </span>

                    <span className="destination-enter">
                      ENTER DESTINATION <b>→</b>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <footer className="navigation-footer">
            <span>✦ INTERACTIVE 3D NAVIGATION</span>
            <span>FITNEXA • YOUR FITNESS. YOUR LIFESTYLE.</span>
            <span>6 DESTINATIONS</span>
          </footer>
        </section>
      ) : (
        <>
          <header className="topbar">
            <button className="back-button" onClick={backToNavigation}>
              ← Back
            </button>

            <div className="logo">FITNEXA</div>

            <button
              className="header-profile"
              onClick={() => openPage('profile')}
            >
              {profileImage ? (
                <img src={profileImage} alt="Profile" />
              ) : (
                '👤'
              )}

              {profileName || 'Profile'}
            </button>
          </header>

          <main className="main-content">

            {/* DAILY ACTIVITY DASHBOARD */}

            {page === 'dashboard' && (
              <>
                <div className="page-hero progress-page-hero">
                  <span>YOUR PERSONAL ACTIVITY CENTER</span>
                  <h1>DASHBOARD</h1>
                  <p>
                    Welcome back, {profileName || 'Athlete'}.
                    Here's your daily activity overview.
                  </p>
                </div>

                <div className="section-heading">
                  <div>
                    <span>DAILY OVERVIEW</span>
                    <h2>Today's Activity</h2>
                  </div>

                  <span className="planner-count">
                    {today}
                  </span>
                </div>

                <div className="stats-grid">
                  <div className="stat-card">
                    <span>🏋️</span>
                    <h2>{todayWorkouts}</h2>
                    <p>Today's Workouts</p>
                  </div>

                  <div className="stat-card">
                    <span>⏱️</span>
                    <h2>{todayMinutes}</h2>
                    <p>Activity Minutes</p>
                  </div>

                  <div className="stat-card">
                    <span>💧</span>
                    <h2>{todayWater}</h2>
                    <p>Water Glasses Today</p>
                  </div>
                </div>

                <div className="section-heading">
                  <div>
                    <span>YOUR WEEKLY JOURNEY</span>
                    <h2>Weekly Activity</h2>
                  </div>
                </div>

                <div className="content-card">
                  <div className="dashboard-chart-heading">
                    <div>
                      <span>LAST 7 DAYS</span>
                      <h2>{weeklyTotal} minutes</h2>
                      <p>Total recorded activity</p>
                    </div>

                    <span className="dashboard-chart-icon">📈</span>
                  </div>

                  <div className="dashboard-chart">
                    {weeklyMinutes.map((day) => {
                      const height =
                        day.minutes > 0
                          ? Math.max(
                              8,
                              (day.minutes / maxWeeklyMinutes) * 100
                            )
                          : 4

                      return (
                        <div
                          className="dashboard-chart-column"
                          key={day.date}
                        >
                          <span className="dashboard-chart-value">
                            {day.minutes}
                          </span>

                          <div className="dashboard-chart-track">
                            <div
                              className="dashboard-chart-bar"
                              style={{ height: `${height}%` }}
                            />
                          </div>

                          <span className="dashboard-chart-label">
                            {day.label}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  <p className="wellness-note">
                    Only activities recorded in FITNEXA appear in this chart.
                  </p>
                </div>

                <div className="section-heading">
                  <div>
                    <span>YOUR DAILY HABITS</span>
                    <h2>Quick Actions</h2>
                  </div>
                </div>

                <div className="dashboard-actions">
                  <button
                    className="dashboard-action-card"
                    onClick={() => openPage('workouts')}
                  >
                    <span>🏋️</span>
                    <h3>Start Workout</h3>
                    <p>Explore your movement routine.</p>
                    <b>OPEN →</b>
                  </button>

                  <button
                    className="dashboard-action-card"
                    onClick={() => changeWater(1)}
                  >
                    <span>💧</span>
                    <h3>Record Water</h3>
                    <p>Add one glass to today's record.</p>
                    <b>ADD +</b>
                  </button>

                  <button
                    className="dashboard-action-card"
                    onClick={() => openPage('nutrition')}
                  >
                    <span>🥗</span>
                    <h3>Meal Ideas</h3>
                    <p>Explore balanced food inspiration.</p>
                    <b>EXPLORE →</b>
                  </button>

                  <button
                    className="dashboard-action-card"
                    onClick={() => openPage('ai')}
                  >
                    <span>🤖</span>
                    <h3>Ask AI Trainer</h3>
                    <p>Learn about movement and wellness.</p>
                    <b>CHAT →</b>
                  </button>
                </div>

                <div className="section-heading">
                  <div>
                    <span>YOUR PLANNING</span>
                    <h2>Workout Plans Summary</h2>
                  </div>
                </div>

                <div className="stats-grid">
                  <div className="stat-card">
                    <span>📅</span>
                    <h2>{plans.length}</h2>
                    <p>Total Saved Plans</p>
                  </div>

                  <div className="stat-card">
                    <span>✅</span>
                    <h2>{completedPlans}</h2>
                    <p>Plans Marked Complete</p>
                  </div>

                  <div className="stat-card">
                    <span>📝</span>
                    <h2>{plans.length - completedPlans}</h2>
                    <p>Other Saved Plans</p>
                  </div>
                </div>

                <div className="content-card">
                  <h2>Keep Going! 🌟</h2>
                  <p>
                    Progress is about consistency, enjoyment and taking
                    care of yourself. Remember to include rest in your routine.
                  </p>
                </div>
              </>
            )}

            {/* WORKOUTS */}

            {page === 'workouts' && (
              <>
                <div className="page-hero workout-page-hero">
                  <span>MOVE YOUR BODY</span>
                  <h1>WORKOUTS</h1>
                  <p>
                    Explore comfortable movement and beginner-friendly
                    activities.
                  </p>
                </div>

                <div className="section-heading">
                  <div>
                    <span>YOUR TRAINING SESSION</span>
                    <h2>Full Body Movement</h2>
                  </div>
                </div>

                <div className="workout-panel">
                  {!started && !completed && (
                    <>
                      <div className="workout-big-icon">🏋️</div>
                      <h2>Ready to get moving?</h2>
                      <p>
                        Five simple activities with comfortable breaks
                        whenever you need them.
                      </p>

                      <button
                        className="primary-button"
                        onClick={startWorkout}
                      >
                        Start Workout →
                      </button>
                    </>
                  )}

                  {started && (
                    <>
                      <div className="workout-big-icon">
                        {exercises[current].icon}
                      </div>

                      <span className="eyebrow">
                        EXERCISE {current + 1} OF {exercises.length}
                      </span>

                      <h2>{exercises[current].name}</h2>
                      <p>{exercises[current].description}</p>

                      <div className="timer">{time}s</div>

                      <div className="timer-actions">
                        <button
                          className="primary-button"
                          onClick={() => setPaused(!paused)}
                        >
                          {paused ? 'Resume' : 'Pause'}
                        </button>

                        <button
                          className="secondary-button"
                          onClick={nextExercise}
                        >
                          Skip →
                        </button>

                        <button
                          className="secondary-button"
                          onClick={resetWorkout}
                        >
                          End
                        </button>
                      </div>
                    </>
                  )}

                  {completed && (
                    <>
                      <div className="workout-big-icon">🎉</div>
                      <h2>Workout Completed!</h2>

                      <p>
                        Great work. Remember to hydrate and take time to
                        rest.
                      </p>

                      <button
                        className="primary-button"
                        onClick={resetWorkout}
                      >
                        Done
                      </button>
                    </>
                  )}
                </div>

                <div className="section-heading">
                  <div>
                    <span>YOUR ROUTINE</span>
                    <h2>Exercise List</h2>
                  </div>
                </div>

                <div className="exercise-list">
                  {exercises.map((exercise, index) => (
                    <div className="exercise-card" key={exercise.name}>
                      <span className="exercise-icon">
                        {exercise.icon}
                      </span>

                      <div>
                        <h3>
                          {index + 1}. {exercise.name}
                        </h3>
                        <p>{exercise.description}</p>
                      </div>

                      <span className="exercise-time">
                        {exercise.duration}s
                      </span>
                    </div>
                  ))}
                </div>

                {/* WORKOUT PLANNER */}

                <div className="section-heading planner-heading">
                  <div>
                    <span>BUILD YOUR OWN ROUTINE</span>
                    <h2>Workout Planner</h2>
                  </div>

                  <span className="planner-count">
                    {plans.length} SAVED
                  </span>
                </div>

                <form
                  id="workout-planner-form"
                  className="planner-form"
                  onSubmit={saveWorkoutPlan}
                >
                  <h3>
                    {editingPlanId
                      ? '✏️ Edit Workout Plan'
                      : '＋ Create New Plan'}
                  </h3>

                  <label htmlFor="planner-name">Plan Name</label>

                  <input
                    id="planner-name"
                    type="text"
                    placeholder="Example: Morning Movement"
                    value={plannerName}
                    onChange={(event) =>
                      setPlannerName(event.target.value)
                    }
                    maxLength={60}
                    required
                  />

                  <label htmlFor="planner-date">Workout Date</label>

                  <input
                    id="planner-date"
                    type="date"
                    value={plannerDate}
                    onChange={(event) =>
                      setPlannerDate(event.target.value)
                    }
                    required
                  />

                  <div className="planner-exercise-heading">
                    <h4>Exercises</h4>
                    <span>{plannerExercises.length} ITEMS</span>
                  </div>

                  <div className="planner-exercise-list">
                    {plannerExercises.map((exercise, index) => (
                      <div
                        className="planner-exercise-row"
                        key={exercise.id}
                      >
                        <span className="planner-exercise-number">
                          {String(index + 1).padStart(2, '0')}
                        </span>

                        <input
                          type="text"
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

                        <div className="planner-duration">
                          <input
                            type="number"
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
                          className="planner-remove"
                          onClick={() =>
                            removePlannerExercise(exercise.id)
                          }
                          aria-label="Remove exercise"
                          title="Remove exercise"
                          disabled={plannerExercises.length === 1}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="planner-add-button"
                    onClick={addPlannerExercise}
                  >
                    ＋ Add Exercise
                  </button>

                  {plannerError && (
                    <p className="planner-error">{plannerError}</p>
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
                          ? 'Update Plan'
                          : 'Save Workout Plan'}
                    </button>

                    {editingPlanId && (
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={resetPlannerForm}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>

                <div className="section-heading">
                  <div>
                    <span>YOUR PERSONAL SCHEDULE</span>
                    <h2>Saved Workout Plans</h2>
                  </div>
                </div>

                {plans.length === 0 ? (
                  <div className="planner-empty">
                    <span>📅</span>
                    <h3>No workout plans yet</h3>
                    <p>Create your first plan using the form above.</p>
                  </div>
                ) : (
                  <div className="saved-plans-list">
                    {plans.map((plan) => {
                      const totalMinutes = plan.exercises.reduce(
                        (total, exercise) =>
                          total + Number(exercise.duration || 0),
                        0
                      )

                      return (
                        <article
                          className={`saved-plan-card ${
                            plan.completed ? 'plan-completed' : ''
                          }`}
                          key={plan.id}
                        >
                          <div className="saved-plan-top">
                            <div>
                              <span className="saved-plan-date">
                                📅 {plan.date}
                              </span>

                              <h3>{plan.name}</h3>
                            </div>

                            <span
                              className={`plan-status ${
                                plan.completed ? 'status-complete' : ''
                              }`}
                            >
                              {plan.completed
                                ? '✓ COMPLETED'
                                : 'UPCOMING'}
                            </span>
                          </div>

                          <div className="saved-plan-meta">
                            <span>
                              🏃 {plan.exercises.length} exercises
                            </span>

                            <span>
                              ⏱️ {totalMinutes} minutes
                            </span>
                          </div>

                          <div className="saved-plan-exercises">
                            {plan.exercises.map((exercise) => (
                              <div key={exercise.id}>
                                <span>{exercise.name}</span>
                                <small>{exercise.duration} min</small>
                              </div>
                            ))}
                          </div>

                          <div className="saved-plan-actions">
                            <button
                              className="primary-button"
                              onClick={() =>
                                togglePlanCompleted(plan)
                              }
                            >
                              {plan.completed
                                ? 'Mark Incomplete'
                                : '✓ Mark Completed'}
                            </button>

                            <button
                              className="secondary-button"
                              onClick={() => editWorkoutPlan(plan)}
                            >
                              Edit
                            </button>

                            <button
                              className="planner-delete-button"
                              onClick={() =>
                                deleteWorkoutPlan(plan.id)
                              }
                            >
                              Delete
                            </button>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                )}
              </>
            )}

            {/* NUTRITION */}

            {page === 'nutrition' && (
              <>
                <div className="page-hero nutrition-page-hero">
                  <span>FUEL YOUR DAY</span>
                  <h1>NUTRITION</h1>

                  <p>
                    Discover balanced food ideas and build healthy daily
                    habits.
                  </p>
                </div>

                <div className="water-card">
                  <div className="water-icon">💧</div>

                  <span>HYDRATION TRACKER</span>

                  <h2>
                    {water} <small>glasses recorded</small>
                  </h2>

                  <p>Keep water available and drink regularly.</p>

                  <div className="water-actions">
                    <button
                      className="primary-button"
                      onClick={() => changeWater(1)}
                    >
                      + Add Glass
                    </button>

                    <button
                      className="secondary-button"
                      onClick={() => changeWater(-1)}
                    >
                      − Remove
                    </button>
                  </div>
                </div>

                <div className="section-heading">
                  <div>
                    <span>FOOD INSPIRATION</span>
                    <h2>Meal Ideas</h2>
                  </div>
                </div>

                <div className="meal-tabs">
                  {(Object.keys(meals) as (keyof typeof meals)[]).map(
                    (meal) => (
                      <button
                        key={meal}
                        className={mealTab === meal ? 'active' : ''}
                        onClick={() => setMealTab(meal)}
                      >
                        {meal}
                      </button>
                    )
                  )}
                </div>

                <div className="meal-list">
                  {meals[mealTab].map((meal, index) => (
                    <div className="meal-card" key={meal}>
                      <span>{['🥣', '🍽️', '🥑'][index]}</span>
                      <h3>{meal}</h3>
                      <small>MEAL IDEA</small>
                    </div>
                  ))}
                </div>

                <p className="wellness-note">
                  Enjoy balanced meals, eat regularly and choose foods
                  available to you. These are general meal ideas, not a
                  restrictive diet plan.
                </p>
              </>
            )}

            {/* AI TRAINER */}

            {page === 'ai' && (
              <>
                <div className="page-hero ai-page-hero">
                  <span>YOUR FITNESS COMPANION</span>
                  <h1>AI TRAINER</h1>

                  <p>
                    Ask questions about movement, hydration, recovery and
                    healthy daily habits.
                  </p>
                </div>

                <div className="ai-card">
                  <div className="ai-chat-header">
                    <div className="ai-avatar">🤖</div>

                    <div>
                      <h2>FITNEXA AI</h2>
                      <p>Personal Fitness Assistant</p>
                    </div>

                    <span className="ai-status">● Online</span>
                  </div>

                  <div className="ai-welcome-message">
                    <h3>Welcome to FITNEXA AI!</h3>

                    <p>
                      How can I help you today? Ask me about workouts,
                      balanced meals, hydration or recovery.
                    </p>
                  </div>

                  {chatMessages.length === 0 && (
                    <div className="ai-suggestions">
                      <span>TRY ASKING</span>

                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => askAI(suggestion)}
                          disabled={aiLoading}
                        >
                          {suggestion} →
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="ai-chat-messages">
                    {chatMessages.map((message, index) => (
                      <div
                        key={index}
                        className={`chat-message ${
                          message.role === 'user'
                            ? 'user-message'
                            : 'model-message'
                        }`}
                      >
                        <div className="chat-avatar">
                          {message.role === 'user' ? '👤' : '🤖'}
                        </div>

                        <div className="chat-bubble">
                          <span>
                            {message.role === 'user'
                              ? 'YOU'
                              : 'FITNEXA AI'}
                          </span>

                          <p>{message.text}</p>
                        </div>
                      </div>
                    ))}

                    {aiLoading && (
                      <div className="chat-message model-message">
                        <div className="chat-avatar">🤖</div>

                        <div className="chat-bubble">
                          <span>FITNEXA AI</span>
                          <p>FITNEXA is thinking...</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {aiError && (
                    <div className="ai-error-box">
                      <strong>Connection Error</strong>
                      <p>{aiError}</p>
                    </div>
                  )}

                  <form
                    className="ai-chat-form"
                    onSubmit={(event) => {
                      event.preventDefault()
                      askAI()
                    }}
                  >
                    <input
                      placeholder="Message FITNEXA AI..."
                      value={aiQuestion}
                      onChange={(e) => setAiQuestion(e.target.value)}
                      disabled={aiLoading}
                    />

                    <button
                      type="submit"
                      disabled={aiLoading || !aiQuestion.trim()}
                    >
                      ➤
                    </button>
                  </form>

                  <button
                    className="new-chat-button"
                    onClick={startNewChat}
                    disabled={aiLoading}
                  >
                    + New Chat
                  </button>

                  <p className="ai-disclaimer">
                    General wellness information only, not medical advice.
                  </p>
                </div>
              </>
            )}

            {/* PROGRESS */}

            {page === 'progress' && (
              <>
                <div className="page-hero progress-page-hero">
                  <span>YOUR FITNESS JOURNEY</span>
                  <h1>PROGRESS</h1>

                  <p>
                    Every step counts. Celebrate your activity and
                    consistency.
                  </p>
                </div>

                <div className="stats-grid">
                  <div className="stat-card">
                    <span>🏆</span>
                    <h2>{completedWorkouts}</h2>
                    <p>Completed Workouts</p>
                  </div>

                  <div className="stat-card">
                    <span>⏱️</span>
                    <h2>{workoutMinutes}</h2>
                    <p>Workout Minutes</p>
                  </div>

                  <div className="stat-card">
                    <span>💧</span>
                    <h2>{water}</h2>
                    <p>Water Glasses</p>
                  </div>
                </div>

                <div className="content-card">
                  <h2>Keep Going! 🌟</h2>

                  <p>
                    Enjoy your progress, make time for rest and choose
                    activities that feel comfortable for you.
                  </p>
                </div>
              </>
            )}

            {/* PROFILE */}

            {page === 'profile' && (
              <>
                <div className="page-hero profile-page-hero">
                  <span>YOUR PERSONAL SPACE</span>
                  <h1>MY PROFILE</h1>
                  <p>Manage your account and fitness preferences.</p>
                </div>

                <div className="profile-card">
                  <div className="profile-photo-section">
                    <div className="profile-photo-preview">
                      {profileImage ? (
                        <img src={profileImage} alt="Your profile" />
                      ) : (
                        <span>👤</span>
                      )}
                    </div>

                    <label
                      htmlFor="profile-photo-input"
                      className="profile-upload-button"
                    >
                      {imageUploading
                        ? 'Uploading...'
                        : '📷 Upload Profile Photo'}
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
                        className="profile-remove-button"
                        onClick={removeProfileImage}
                        disabled={imageUploading}
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>

                  <h2>Personal Information</h2>
                  <p className="profile-email">{user.email}</p>

                  {editingProfile ? (
                    <div className="profile-edit-form">
                      <input
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        placeholder="Your name"
                      />

                      <input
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
                        placeholder="Age"
                      />

                      <input
                        type="number"
                        value={fitnessProfile.height}
                        onChange={(e) =>
                          setFitnessProfile((p) => ({
                            ...p,
                            height: e.target.value,
                          }))
                        }
                        placeholder="Height in cm (optional)"
                      />

                      <input
                        type="number"
                        value={fitnessProfile.weight}
                        onChange={(e) =>
                          setFitnessProfile((p) => ({
                            ...p,
                            weight: e.target.value,
                          }))
                        }
                        placeholder="Weight in kg (optional)"
                      />

                      <select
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

                      <select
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

                      <select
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

                      <select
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

                      <button
                        className="primary-button"
                        onClick={saveProfile}
                      >
                        Save Changes
                      </button>

                      <button
                        className="secondary-button"
                        onClick={() => setEditingProfile(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="profile-details">
                      <p>
                        <span>Name</span>
                        {profileName || 'Not added'}
                      </p>

                      <p>
                        <span>Age</span>
                        {fitnessProfile.age || 'Not added'}
                      </p>

                      <p>
                        <span>Height</span>
                        {fitnessProfile.height
                          ? `${fitnessProfile.height} cm`
                          : 'Not added'}
                      </p>

                      <p>
                        <span>Weight</span>
                        {fitnessProfile.weight
                          ? `${fitnessProfile.weight} kg`
                          : 'Not added'}
                      </p>

                      <p>
                        <span>Experience</span>
                        {fitnessProfile.experience}
                      </p>

                      <p>
                        <span>Workout Location</span>
                        {fitnessProfile.workoutLocation}
                      </p>

                      <p>
                        <span>Fitness Interest</span>
                        {fitnessProfile.fitnessInterest}
                      </p>

                      <p>
                        <span>Daily Activity</span>
                        {fitnessProfile.activityLevel}
                      </p>

                      <button
                        className="primary-button"
                        onClick={() => setEditingProfile(true)}
                      >
                        Edit Profile
                      </button>
                    </div>
                  )}

                  <button
                    className="logout-button"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              </>
            )}
          </main>

          <footer className="app-footer">
            <h2>FITNEXA</h2>
            <p>Your Fitness. Your Lifestyle. Your Future.</p>
            <span>© 2026 FITNEXA</span>
          </footer>
        </>
      )}
    </div>
  )
}

export default App
