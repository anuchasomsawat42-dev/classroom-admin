-- 1) Create a teacher in Supabase Auth first.
-- 2) Replace this value with the teacher user's id from Authentication > Users.
-- 3) Run this file in the SQL editor.

do $$
declare
  teacher uuid := '00000000-0000-0000-0000-000000000000';
  s1 uuid := '11111111-1111-1111-1111-111111111111';
  s2 uuid := '22222222-2222-2222-2222-222222222222';
  s3 uuid := '33333333-3333-3333-3333-333333333333';
  s4 uuid := '44444444-4444-4444-4444-444444444444';
  s5 uuid := '55555555-5555-5555-5555-555555555555';
begin
  if teacher = '00000000-0000-0000-0000-000000000000' then
    raise exception 'Replace teacher with your Supabase auth user id before running seed.sql';
  end if;

  insert into public.students (id, teacher_id, student_no, first_name, last_name, classroom, email, phone)
  values
    (s1, teacher, '101', 'ปภาวดี', 'แสงทอง', 'ม.1', 'papawadee@example.com', '081-111-2233'),
    (s2, teacher, '102', 'ธนกฤต', 'ใจดี', 'ม.1', 'thanakrit@example.com', '082-222-3344'),
    (s3, teacher, '103', 'รินรดา', 'วัฒนากุล', 'ม.1', 'rinrada@example.com', '083-333-4455'),
    (s4, teacher, '104', 'ภาคิน', 'ศรีสุข', 'ม.1', 'pakin@example.com', '084-444-5566'),
    (s5, teacher, '105', 'ชาลิสา', 'เพียรเรียน', 'ม.1', 'chalisa@example.com', '085-555-6677')
  on conflict (teacher_id, student_no) do update set
    first_name = excluded.first_name,
    last_name = excluded.last_name,
    classroom = excluded.classroom,
    email = excluded.email,
    phone = excluded.phone;

  insert into public.attendance (teacher_id, student_id, attendance_date, status)
  values
    (teacher, s1, current_date, 'present'),
    (teacher, s2, current_date, 'late'),
    (teacher, s3, current_date, 'present'),
    (teacher, s4, current_date, 'leave'),
    (teacher, s5, current_date, 'absent')
  on conflict (student_id, attendance_date) do update set status = excluded.status;

  insert into public.scores (teacher_id, student_id, assignment, midterm, final_exam)
  values
    (teacher, s1, 28, 24, 32),
    (teacher, s2, 25, 22, 28),
    (teacher, s3, 30, 26, 35),
    (teacher, s4, 20, 18, 24),
    (teacher, s5, 22, 17, 21)
  on conflict (student_id) do update set
    assignment = excluded.assignment,
    midterm = excluded.midterm,
    final_exam = excluded.final_exam;
end $$;
