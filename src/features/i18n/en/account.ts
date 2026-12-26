// English for sign-in, the first-run screens and the study plan setup, keyed by the Kazakh source.

export const ACCOUNT_EN: Record<string, string> = {
  // Sign in and register
  'Тіркелу үшін Пайдаланушы келісімі мен Құпиялылық саясатына келісуің керек': 'To register, accept the Terms of Use and the Privacy Policy',
  'Құпиясөзді қалпына келтіру сілтемесі email-ге жіберілді!': 'A password reset link was sent to your email!',
  'Профиль сәтті бапталды! Қош келдің.': 'Profile is ready. Welcome!', 'Жаңа батыр, қош келдің!': 'Welcome, new hero!',
  'Құпиясөзді қалпына келтір': 'Reset your password', 'Қайта оралдың, батыр!': 'Welcome back, hero!',
  'Аккаунт аш, поштаңды раста, сосын аватар мен атыңды таңдайсың.': 'Create an account, confirm your email, then pick an avatar and a name.',
  'Сквадың сені күтіп тұр. Жолыңды жалғастыр.': 'Your squad is waiting. Pick up where you left off.',
  'Досың сені «{*}» сквадына шақырды! Тіркеліп, бірге оқуды баста.': 'A friend invited you to squad “{*}”! Register and start studying together.',
  'Google арқылы жалғастыру': 'Continue with Google',
  'Бір батырма: жаңа болсаң — аккаунт бірден ашылады, бұрын тіркелсең — кіресің.': 'One button: it creates your account or signs you in.',
  'немесе пошта арқылы': 'or use email', 'Кіру': 'Sign in', 'Тіркелу': 'Register', 'Аккаунт ашылды': 'Account created',
  'Аккаунт ашылды, бірақ профиль сақталмады.': 'Account created, but the profile was not saved.',
  'Бапталуда...': 'Setting up...', 'Профильді қайта баптау': 'Retry profile setup',
  '{*} ішінде Google арқылы кіру жұмыс істемейді. Пошта арқылы кір немесе сілтемені Safari не Chrome-да аш.':
    'Google sign-in does not work inside {*}. Use email, or open the link in Safari or Chrome.',
  'Сілтемені көшіру': 'Copy link', 'Шақыру коды бар ма?': 'Have an invite code?', 'Сквадқа шақыру коды': 'Squad invite code',
  'Достарыңның тобына автоматты қосыласың': 'You join your friends’ group automatically', 'мысалы': 'for example',
  'Email пошта': 'Email', 'Құпиясөз': 'Password', 'Құпиясөзді ұмыттың ба?': 'Forgot your password?', 'Жүктелуде...': 'Loading...',
  'Штабқа кіру': 'Enter HQ', 'Аккаунт ашу': 'Create account', 'Сілтеме жіберу': 'Send link',
  '← Кіру бөліміне қайту': '← Back to sign in',
  'Әр оқушының деректері Firebase Authentication арқылы шифрланып, қауіпсіз сақталады.':
    'Each student’s data is encrypted and stored securely with Firebase Authentication.',

  // Avatar and name
  'Суретті жүктеу мүмкін болмады. Басқа сурет таңда.': 'Could not upload the picture. Choose another.',
  'Сақталмады. Интернетті тексеріп, қайта көр.': 'Not saved. Check the internet and try again.',
  'Аватар мен атыңды таңда': 'Choose an avatar and a name', 'кезең': 'step', 'Кейін': 'Later', 'Аватарыңды таңда': 'Choose your avatar',
  'Ол сенімен бірге ҰБТ жолынан өтеді.': 'It travels the exam road with you.', '{#}-аватар': 'Avatar {#}',
  'Сенің суретің таңдалды': 'Your picture is selected', 'Өз суретіңді жүкте': 'Upload your picture', 'Әрі қарай': 'Next',
  'Атың кім, батыр?': 'What is your name, hero?', 'Достарың сені осы атпен көреді.': 'Friends will see you by this name.',
  'Мысалы: Батырхан': 'For example: Batyrkhan', 'Сенің атың': 'Your name', 'Сақталып жатыр…': 'Saving…', 'Сақтау': 'Save',
  'Артқа': 'Back', 'Жолың басталды!': 'Your journey has started!',
  'Әр дұрыс жауап XP береді: E рангінен S рангіне дейін көтеріл.': 'Every correct answer gives XP: climb from rank E to rank S.',
  'Бастау': 'Start',

  // Email check
  'Әзірге расталмаған. Хаттағы сілтемені басып, қайта тексер.': 'Not confirmed yet. Open the link in the email, then check again.',
  'Тексеру мүмкін болмады. Интернетті тексер.': 'Could not check. Check your internet.',
  'Хат қайта жіберілді. «Спам» бумасын да қара.': 'Email sent again. Check your spam folder too.',
  'Хат жіберілмеді, біраздан соң қайталап көр.': 'Email not sent. Try again a little later.', 'Поштаңды раста': 'Confirm your email',
  'поштасына растау хаты жіберілді. Хаттағы сілтемені бас, сосын осында «Растадым» түймесін бас.':
    'was sent a confirmation email. Open its link, then press “I confirmed” here.',
  'Растадым': 'I confirmed', 'Хатты қайта жіберу ({#} с)': 'Resend email ({#} s)', 'Хатты қайта жіберу': 'Resend email',
  'Басқа поштамен кіру': 'Use another email',

  // Study plan
  'Жеке жоспарыңды баптайық': 'Let’s set up your plan', '2 минут • кейін өзгертуге болады': '2 minutes • change it any time',
  'Кейінірек': 'Later', 'Жоспарды сақтау мүмкін болмады. Қайта көріңіз.': 'Could not save the plan. Try again.',
  'ЖЕКЕ ЖОСПАР': 'YOUR PLAN', 'Баптау барысы': 'Setup progress', 'Қай ҰБТ форматына дайындаласың?': 'Which UNT format are you preparing for?',
  'Мақсатты балың қанша?': 'What is your target score?', 'Сенің мақсатың': 'Your goal',
  'Бұл — сенің мақсатың. Болжам емес.': 'This is your goal, not a prediction.', 'Емтиханды қашан тапсырасың?': 'When is your exam?',
  'Емтихан күні': 'Exam date', 'Аптасына неше күн оқисың?': 'How many days a week will you study?', 'Күн саны': 'Number of days',
  'Күніне қанша минут бөле аласың?': 'How many minutes a day can you give?', 'Минут': 'Minutes',
  'Жоспар осы уақыттан аспайды.': 'The plan will not exceed this time.', 'Бейіндік пәндерің қандай?': 'What are your profile subjects?',
  'Міндетті пәндер автоматты түрде қосылады:': 'Required subjects are added automatically:',
  'Өз деңгейіңді қалай бағалайсың? (Міндетті емес)': 'How do you rate your level? (Optional)',
  'Бастапқы': 'Beginner', 'Орташа': 'Intermediate', 'Сенімді': 'Confident', 'Әзірше білмеймін': 'Not sure yet',
  'Бұл өзіндік бағалау, диагностика емес.': 'This is a self-rating, not a diagnosis.', 'Бастапқы жоспар дайын': 'Your first plan is ready',
  'минут': 'minutes',
  'Алғашқы жоспар сенің таңдауыңа негізделеді. Нақты жауаптар жиналғанда ғана тақырыптарға қосымша уақыт бөлінеді.':
    'The first plan follows your choices. Topics get extra time only once real answers come in.',
  'Жоспарды сақтау': 'Save plan', 'Жалғастыру': 'Continue',
  'Стандартты ҰБТ': 'Standard UNT', 'Шығармашылық бағыт': 'Creative track', 'Қысқартылған оқу мерзімі': 'Shortened program',
  'Қысқартылған шығармашылық бағыт': 'Shortened creative track',

  // Subjects
  'Математикалық сауаттылық': 'Mathematical literacy', 'Оқу сауаттылығы': 'Reading literacy', 'Математика': 'Mathematics',
  'Физика': 'Physics', 'Химия': 'Chemistry', 'Биология': 'Biology', 'География': 'Geography', 'Информатика': 'Computer science',
  'Ағылшын тілі': 'English', 'Қазақ тілі': 'Kazakh language', 'Қазақ әдебиеті': 'Kazakh literature',
  'Орыс тілі': 'Russian language', 'Орыс әдебиеті': 'Russian literature', 'Құқық негіздері': 'Fundamentals of law',
};
