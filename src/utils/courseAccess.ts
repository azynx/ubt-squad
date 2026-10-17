export interface CourseAccessResult {
  hasAccess: boolean;
  isAdmin: boolean;
  unlockedAt?: string;
}

export async function checkAliCourseAccess(user: any): Promise<CourseAccessResult> {
  if (!user) return { hasAccess: false, isAdmin: false };
  const isAdmin = user.email === 'dalelhanali517@gmail.com';
  return { hasAccess: true, isAdmin };
}

export async function checkDjtCourseAccess(user: any): Promise<CourseAccessResult> {
  if (!user) return { hasAccess: false, isAdmin: false };
  const isAdmin = user.email === 'dalelhanali517@gmail.com';
  return { hasAccess: true, isAdmin };
}
