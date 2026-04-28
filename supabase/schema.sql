create extension if not exists "pgcrypto";

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references auth.users(id) on delete cascade default auth.uid(),
  student_no text not null,
  first_name text not null,
  last_name text not null,
  classroom text not null default 'ม.1',
  email text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (teacher_id, student_no)
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references auth.users(id) on delete cascade default auth.uid(),
  student_id uuid not null references public.students(id) on delete cascade,
  attendance_date date not null,
  status text not null check (status in ('present', 'absent', 'leave', 'late')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, attendance_date)
);

create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references auth.users(id) on delete cascade default auth.uid(),
  student_id uuid not null references public.students(id) on delete cascade,
  assignment numeric(5,2) not null default 0 check (assignment >= 0 and assignment <= 30),
  midterm numeric(5,2) not null default 0 check (midterm >= 0 and midterm <= 30),
  final_exam numeric(5,2) not null default 0 check (final_exam >= 0 and final_exam <= 40),
  total numeric(5,2) generated always as (assignment + midterm + final_exam) stored,
  grade text generated always as (
    case
      when assignment + midterm + final_exam >= 80 then 'A'
      when assignment + midterm + final_exam >= 75 then 'B+'
      when assignment + midterm + final_exam >= 70 then 'B'
      when assignment + midterm + final_exam >= 65 then 'C+'
      when assignment + midterm + final_exam >= 60 then 'C'
      when assignment + midterm + final_exam >= 55 then 'D+'
      when assignment + midterm + final_exam >= 50 then 'D'
      else 'F'
    end
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id)
);

create table if not exists public.homeroom_entries (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references auth.users(id) on delete cascade default auth.uid(),
  homeroom_date date not null,
  topic text not null,
  note text not null,
  image_url text,
  image_urls jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saving_records (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references auth.users(id) on delete cascade default auth.uid(),
  student_id uuid not null references public.students(id) on delete cascade,
  saving_date date not null,
  amount numeric(8,2) not null default 0 check (amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, saving_date)
);

create table if not exists public.assignment_tasks (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references auth.users(id) on delete cascade default auth.uid(),
  classroom text not null,
  title text not null,
  subject text not null,
  teacher_name text,
  description text,
  due_date date not null,
  link_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.assignment_progress (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references auth.users(id) on delete cascade default auth.uid(),
  assignment_id uuid not null references public.assignment_tasks(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  status text not null check (status in ('pending', 'submitted', 'checked', 'late', 'missing')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (assignment_id, student_id)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_students_updated_at on public.students;
create trigger set_students_updated_at
before update on public.students
for each row execute function public.set_updated_at();

drop trigger if exists set_attendance_updated_at on public.attendance;
create trigger set_attendance_updated_at
before update on public.attendance
for each row execute function public.set_updated_at();

drop trigger if exists set_scores_updated_at on public.scores;
create trigger set_scores_updated_at
before update on public.scores
for each row execute function public.set_updated_at();

drop trigger if exists set_homeroom_entries_updated_at on public.homeroom_entries;
create trigger set_homeroom_entries_updated_at
before update on public.homeroom_entries
for each row execute function public.set_updated_at();

drop trigger if exists set_saving_records_updated_at on public.saving_records;
create trigger set_saving_records_updated_at
before update on public.saving_records
for each row execute function public.set_updated_at();

drop trigger if exists set_assignment_tasks_updated_at on public.assignment_tasks;
create trigger set_assignment_tasks_updated_at
before update on public.assignment_tasks
for each row execute function public.set_updated_at();

drop trigger if exists set_assignment_progress_updated_at on public.assignment_progress;
create trigger set_assignment_progress_updated_at
before update on public.assignment_progress
for each row execute function public.set_updated_at();

alter table public.students enable row level security;
alter table public.attendance enable row level security;
alter table public.scores enable row level security;
alter table public.homeroom_entries enable row level security;
alter table public.saving_records enable row level security;
alter table public.assignment_tasks enable row level security;
alter table public.assignment_progress enable row level security;

drop policy if exists "Teachers can read their students" on public.students;
create policy "Teachers can read their students"
on public.students for select
to authenticated
using (teacher_id = auth.uid());

drop policy if exists "Teachers can insert their students" on public.students;
create policy "Teachers can insert their students"
on public.students for insert
to authenticated
with check (teacher_id = auth.uid());

drop policy if exists "Teachers can update their students" on public.students;
create policy "Teachers can update their students"
on public.students for update
to authenticated
using (teacher_id = auth.uid())
with check (teacher_id = auth.uid());

drop policy if exists "Teachers can delete their students" on public.students;
create policy "Teachers can delete their students"
on public.students for delete
to authenticated
using (teacher_id = auth.uid());

drop policy if exists "Teachers can read attendance" on public.attendance;
create policy "Teachers can read attendance"
on public.attendance for select
to authenticated
using (teacher_id = auth.uid());

drop policy if exists "Teachers can upsert attendance" on public.attendance;
create policy "Teachers can upsert attendance"
on public.attendance for all
to authenticated
using (teacher_id = auth.uid())
with check (teacher_id = auth.uid());

drop policy if exists "Teachers can read scores" on public.scores;
create policy "Teachers can read scores"
on public.scores for select
to authenticated
using (teacher_id = auth.uid());

drop policy if exists "Teachers can upsert scores" on public.scores;
create policy "Teachers can upsert scores"
on public.scores for all
to authenticated
using (teacher_id = auth.uid())
with check (teacher_id = auth.uid());

drop policy if exists "Teachers can read homeroom entries" on public.homeroom_entries;
create policy "Teachers can read homeroom entries"
on public.homeroom_entries for select
to authenticated
using (teacher_id = auth.uid());

drop policy if exists "Teachers can manage homeroom entries" on public.homeroom_entries;
create policy "Teachers can manage homeroom entries"
on public.homeroom_entries for all
to authenticated
using (teacher_id = auth.uid())
with check (teacher_id = auth.uid());

drop policy if exists "Teachers can read saving records" on public.saving_records;
create policy "Teachers can read saving records"
on public.saving_records for select
to authenticated
using (teacher_id = auth.uid());

drop policy if exists "Teachers can manage saving records" on public.saving_records;
create policy "Teachers can manage saving records"
on public.saving_records for all
to authenticated
using (teacher_id = auth.uid())
with check (teacher_id = auth.uid());

drop policy if exists "Teachers can read assignment tasks" on public.assignment_tasks;
create policy "Teachers can read assignment tasks"
on public.assignment_tasks for select
to authenticated
using (teacher_id = auth.uid());

drop policy if exists "Teachers can manage assignment tasks" on public.assignment_tasks;
create policy "Teachers can manage assignment tasks"
on public.assignment_tasks for all
to authenticated
using (teacher_id = auth.uid())
with check (teacher_id = auth.uid());

drop policy if exists "Teachers can read assignment progress" on public.assignment_progress;
create policy "Teachers can read assignment progress"
on public.assignment_progress for select
to authenticated
using (teacher_id = auth.uid());

drop policy if exists "Teachers can manage assignment progress" on public.assignment_progress;
create policy "Teachers can manage assignment progress"
on public.assignment_progress for all
to authenticated
using (teacher_id = auth.uid())
with check (teacher_id = auth.uid());
