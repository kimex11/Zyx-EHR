-- Demo data only. Obviously fictional names. Never load real patient data.
insert into public.organizations (id, name)
values ('11111111-1111-1111-1111-111111111111', 'Northgate Family Medicine');

insert into public.patients (org_id, mrn, first_name, last_name, dob, sex, phone, email, insurance)
select
  '11111111-1111-1111-1111-111111111111',
  'NG-' || lpad(g::text, 4, '0'),
  (array['Ada','Bruno','Cleo','Dario','Esme','Ford','Gita','Hugo','Iris','Jonas',
         'Kira','Lars','Mina','Noor','Otto','Pia','Quinn','Rosa','Silas','Tessa',
         'Ulla','Viggo','Wren','Xan','Yara'])[g],
  (array['Alderman','Braithwaite','Castellan','Dunmore','Ellsworth','Fairbanks',
         'Gallowglass','Hartsfield','Ibsenholm','Jarrow','Kettleby','Lindqvist',
         'Marchetti','Nordstrand','Oakhaven','Pemberton','Quillon','Ravensworth',
         'Stillwater','Thorncastle','Umbridge','Vandermolen','Whitlock','Xavier',
         'Yarborough'])[g],
  (date '1945-01-01' + (g * 731))::date,
  (array['female','male','other','unknown']::public.sex_at_birth[])[1 + (g % 4)],
  '555-01' || lpad(g::text, 2, '0'),
  'patient' || g || '@example.test',
  (array['Blue Shield PPO','Medicare Part B','Aetna HMO','Self pay'])[1 + (g % 4)]
from generate_series(1, 25) as g;

-- Coherent history for the first five patients.
insert into public.problems (org_id, patient_id, description, icd10, status, onset_date)
select p.org_id, p.id, v.description, v.icd10, v.status::public.problem_status, v.onset
from public.patients p
join (values
  ('NG-0001', 'Essential hypertension', 'I10', 'active', date '2019-04-12'),
  ('NG-0001', 'Type 2 diabetes mellitus', 'E11.9', 'active', date '2021-08-03'),
  ('NG-0002', 'Asthma, mild persistent', 'J45.30', 'active', date '2010-02-20'),
  ('NG-0003', 'Migraine without aura', 'G43.009', 'active', date '2016-11-05'),
  ('NG-0004', 'Acute bronchitis', 'J20.9', 'resolved', date '2024-01-14'),
  ('NG-0005', 'Hypothyroidism', 'E03.9', 'active', date '2018-06-30')
) as v(mrn, description, icd10, status, onset) on v.mrn = p.mrn;

insert into public.medications (org_id, patient_id, name, dose, route, frequency, status, started_on)
select p.org_id, p.id, v.name, v.dose, v.route, v.freq, v.status::public.medication_status, v.started
from public.patients p
join (values
  ('NG-0001', 'Lisinopril', '10 mg', 'oral', 'once daily', 'active', date '2019-04-20'),
  ('NG-0001', 'Metformin', '500 mg', 'oral', 'twice daily', 'active', date '2021-08-10'),
  ('NG-0002', 'Albuterol HFA', '90 mcg', 'inhaled', 'as needed', 'active', date '2010-03-01'),
  ('NG-0003', 'Sumatriptan', '50 mg', 'oral', 'as needed', 'active', date '2016-11-20'),
  ('NG-0005', 'Levothyroxine', '75 mcg', 'oral', 'once daily', 'active', date '2018-07-05')
) as v(mrn, name, dose, route, freq, status, started) on v.mrn = p.mrn;

insert into public.allergies (org_id, patient_id, substance, reaction, severity)
select p.org_id, p.id, v.substance, v.reaction, v.sev::public.severity
from public.patients p
join (values
  ('NG-0001', 'Penicillin', 'Urticaria', 'moderate'),
  ('NG-0003', 'Latex', 'Contact dermatitis', 'mild'),
  ('NG-0004', 'Sulfa drugs', 'Anaphylaxis', 'severe')
) as v(mrn, substance, reaction, sev) on v.mrn = p.mrn;

-- Twelve months of vitals for the first five patients, with a plausible trend.
insert into public.vitals (
  org_id, patient_id, recorded_at, height_cm, weight_kg,
  bp_systolic, bp_diastolic, heart_rate, resp_rate, temp_c, spo2)
select
  p.org_id,
  p.id,
  now() - (m || ' months')::interval,
  170 + (ascii(substr(p.mrn, 7, 1)) % 20),
  72 + (m * 0.4) + (ascii(substr(p.mrn, 7, 1)) % 15),
  118 + (m % 14),
  74 + (m % 9),
  66 + (m % 12),
  14 + (m % 4),
  36.6 + ((m % 5) * 0.1),
  96 + (m % 4)
from public.patients p
cross join generate_series(0, 11) as m
where p.mrn in ('NG-0001', 'NG-0002', 'NG-0003', 'NG-0004', 'NG-0005');

insert into public.encounters (org_id, patient_id, type, status, started_at, chief_complaint, note)
select
  p.org_id, p.id, 'office_visit', 'signed',
  now() - (v.months_ago || ' months')::interval,
  v.complaint,
  jsonb_build_object(
    'subjective', v.subjective,
    'objective', v.objective,
    'assessment', v.assessment,
    'plan', v.plan)
from public.patients p
join (values
  ('NG-0001', 2, 'Follow up for blood pressure',
   'Reports good adherence to lisinopril. No headaches or dizziness.',
   'BP 128/78 seated. No peripheral edema. Heart regular rate and rhythm.',
   'Essential hypertension, adequately controlled.',
   'Continue lisinopril 10 mg daily. Recheck in three months. Basic metabolic panel today.'),
  ('NG-0002', 1, 'Wheezing with exertion',
   'Increased use of rescue inhaler over the past two weeks, mostly after running.',
   'Scattered expiratory wheeze bilaterally. SpO2 97 percent on room air.',
   'Mild persistent asthma with exercise trigger.',
   'Add daily inhaled corticosteroid. Review inhaler technique. Return in four weeks.'),
  ('NG-0003', 3, 'Recurrent headaches',
   'Two to three headaches per month, unilateral, photophobia, no aura.',
   'Neurologic examination normal. No papilledema.',
   'Migraine without aura.',
   'Continue sumatriptan as needed. Headache diary. Discuss prophylaxis if frequency rises.')
) as v(mrn, months_ago, complaint, subjective, objective, assessment, plan) on v.mrn = p.mrn;

insert into public.appointments (org_id, patient_id, starts_at, ends_at, type, status)
select
  p.org_id, p.id,
  date_trunc('day', now()) + interval '9 hours' + ((row_number() over ()) * interval '30 minutes'),
  date_trunc('day', now()) + interval '9 hours 25 minutes' + ((row_number() over ()) * interval '30 minutes'),
  'office_visit',
  'scheduled'
from public.patients p
where p.mrn in ('NG-0001','NG-0002','NG-0003','NG-0006','NG-0007','NG-0008');

insert into public.tasks (org_id, patient_id, title, due_at, status, priority)
select p.org_id, p.id, v.title, now() + (v.days || ' days')::interval,
       v.status::public.task_status, v.priority::public.task_priority
from public.patients p
join (values
  ('NG-0001', 'Review basic metabolic panel results', 1, 'open', 'high'),
  ('NG-0002', 'Confirm inhaler technique at follow up', 5, 'open', 'normal'),
  ('NG-0004', 'Send referral letter to pulmonology', 2, 'in_progress', 'normal'),
  ('NG-0005', 'Recheck TSH in six weeks', 30, 'open', 'low')
) as v(mrn, title, days, status, priority) on v.mrn = p.mrn;
