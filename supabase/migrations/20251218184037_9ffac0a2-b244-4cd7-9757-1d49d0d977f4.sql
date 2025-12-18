-- Create department enum
CREATE TYPE public.department AS ENUM (
  'cse',
  'cse_ai',
  'cse_aiml',
  'cse_ds',
  'cse_cs',
  'ece',
  'eee',
  'mech',
  'civil',
  'general'
);

-- Add department column to profiles for department admins
ALTER TABLE public.profiles ADD COLUMN department public.department;

-- Add department and estimated_completion_time columns to issues
ALTER TABLE public.issues ADD COLUMN department public.department DEFAULT 'general';
ALTER TABLE public.issues ADD COLUMN estimated_completion_time timestamp with time zone;

-- Create a function to check if user is admin of a specific department
CREATE OR REPLACE FUNCTION public.is_department_admin(_user_id uuid, _department department)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.user_roles ur ON ur.user_id = p.id
    WHERE p.id = _user_id
      AND ur.role = 'admin'
      AND (p.department = _department OR p.department IS NULL)
  )
$$;

-- Create a function to get user's department
CREATE OR REPLACE FUNCTION public.get_user_department(_user_id uuid)
RETURNS department
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT department FROM public.profiles WHERE id = _user_id
$$;

-- Update RLS policy for issues - department admins can only update issues in their department
DROP POLICY IF EXISTS "Admins can update any issue" ON public.issues;

CREATE POLICY "Admins can update any issue" 
ON public.issues 
FOR UPDATE 
USING (
  has_role(auth.uid(), 'admin'::app_role) AND 
  (
    get_user_department(auth.uid()) IS NULL OR 
    get_user_department(auth.uid()) = department OR
    department IS NULL
  )
);