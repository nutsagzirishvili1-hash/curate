import {
  AppointmentEntry,
  BiomarkerMeta,
  InterviewNote,
  JourneyStationMeta,
  LabReading,
  MedicationEntry,
} from '../types/curanote';

export const CHARACTER_SHEET_SRC =
  '/assets/aistudio/Gemini_Generated_Image_bd851c4b96e806bd_b535fad0.jpeg';

export const DEFAULT_INTERVIEWS: InterviewNote[] = [
  { id: 'int-1', roleLabel: 'ინტერვიუ 1', note: 'გაფანტული PDF-ები.' },
  { id: 'int-2', roleLabel: 'ინტერვიუ 2', note: 'დოზის ცვლილება.' },
  { id: 'int-3', roleLabel: 'ინტერვიუ 3', note: 'დაკარგული ჩაწერა.' },
];

export const BIOMARKERS: BiomarkerMeta[] = [
  {
    id: 'vitd',
    label: 'ვიტამინი D',
    unit: 'ნგ/მლ',
    normalMin: 30,
    normalMax: 60,
    idealDirection: 'in_range',
    description: 'სადემონსტრაციო დინამიკა დოზის გაზრდის შემდეგ.',
  },
  {
    id: 'hba1c',
    label: 'HbA1c',
    unit: '%',
    normalMin: 4.5,
    normalMax: 5.7,
    idealDirection: 'down',
    description: 'გლიკირებული ჰემოგლობინის ნიმუშის ცვლილება.',
  },
  {
    id: 'tsh',
    label: 'TSH',
    unit: 'მკსე/მლ',
    normalMin: 0.4,
    normalMax: 4.0,
    idealDirection: 'in_range',
    description: 'ფარისებრი ჯირკვლის მაჩვენებელი დოზის კორექციისას.',
  },
];

export const SAMPLE_LAB_READINGS: LabReading[] = [
  { id: 'lab-vd-1', biomarkerId: 'vitd', date: '2026-01-12', value: 18, sourceLabel: 'ნიმუში PDF · იანვარი' },
  { id: 'lab-vd-2', biomarkerId: 'vitd', date: '2026-03-08', value: 24, sourceLabel: 'ნიმუში PDF · მარტი' },
  { id: 'lab-vd-3', biomarkerId: 'vitd', date: '2026-05-14', value: 33, sourceLabel: 'ნიმუში PDF · მაისი' },
  { id: 'lab-vd-4', biomarkerId: 'vitd', date: '2026-07-22', value: 41, sourceLabel: 'ნიმუში PDF · ივლისი' },

  { id: 'lab-a1c-1', biomarkerId: 'hba1c', date: '2026-01-15', value: 6.9, sourceLabel: 'ნიმუში PDF · იანვარი' },
  { id: 'lab-a1c-2', biomarkerId: 'hba1c', date: '2026-03-19', value: 6.4, sourceLabel: 'ნიმუში PDF · მარტი' },
  { id: 'lab-a1c-3', biomarkerId: 'hba1c', date: '2026-05-21', value: 5.9, sourceLabel: 'ნიმუში PDF · მაისი' },
  { id: 'lab-a1c-4', biomarkerId: 'hba1c', date: '2026-07-28', value: 6.3, sourceLabel: 'ნიმუში PDF · ივლისი' },

  { id: 'lab-tsh-1', biomarkerId: 'tsh', date: '2026-01-20', value: 4.7, sourceLabel: 'ნიმუში PDF · იანვარი' },
  { id: 'lab-tsh-2', biomarkerId: 'tsh', date: '2026-03-25', value: 5.4, sourceLabel: 'ნიმუში PDF · მარტი' },
  { id: 'lab-tsh-3', biomarkerId: 'tsh', date: '2026-05-28', value: 3.6, sourceLabel: 'ნიმუში PDF · მაისი' },
  { id: 'lab-tsh-4', biomarkerId: 'tsh', date: '2026-08-03', value: 2.5, sourceLabel: 'ნიმუში PDF · აგვისტო' },
];

export const SAMPLE_MEDICATIONS: MedicationEntry[] = [
  {
    id: 'med-vd-1',
    name: 'ქოლეკალციფეროლი (ნიმუში)',
    dose: '1000 სე / დღე',
    date: '2026-01-14',
    biomarkerId: 'vitd',
    note: 'საწყისი სადემონსტრაციო დოზა',
  },
  {
    id: 'med-vd-2',
    name: 'ქოლეკალციფეროლი (ნიმუში)',
    dose: '2000 სე / დღე',
    date: '2026-03-10',
    biomarkerId: 'vitd',
    note: 'დოზის კორექცია',
  },
  {
    id: 'med-a1c-1',
    name: 'მეტფორმინი (ნიმუში)',
    dose: '500 მგ / დღე',
    date: '2026-01-18',
    biomarkerId: 'hba1c',
    note: 'კურსის დასაწყისი',
  },
  {
    id: 'med-a1c-2',
    name: 'მეტფორმინი (ნიმუში)',
    dose: 'დროებით შეჩერებული',
    date: '2026-06-10',
    biomarkerId: 'hba1c',
    note: 'პაუზის შემდეგ ჩანს რეგრესია',
  },
  {
    id: 'med-tsh-1',
    name: 'ლევოთიროქსინი (ნიმუში)',
    dose: '25 მკგ / დღე',
    date: '2026-01-22',
    biomarkerId: 'tsh',
    note: 'საწყისი სადემონსტრაციო ჩანაწერი',
  },
  {
    id: 'med-tsh-2',
    name: 'ლევოთიროქსინი (ნიმუში)',
    dose: '50 მკგ / დღე',
    date: '2026-03-28',
    biomarkerId: 'tsh',
    note: 'დოზის შეცვლის შემდეგ გაუმჯობესდა',
  },
];

export const SAMPLE_APPOINTMENTS: AppointmentEntry[] = [
  {
    id: 'apt-vd-1',
    clinic: 'ნიმუში კლინიკა A',
    doctor: 'ენდოკრინოლოგი (ნიმუში)',
    date: '2026-03-05',
    status: 'completed',
    biomarkerId: 'vitd',
  },
  {
    id: 'apt-vd-2',
    clinic: 'ნიმუში კლინიკა B',
    doctor: 'ოჯახის ექიმი (ნიმუში)',
    date: '2026-09-12',
    status: 'upcoming',
    biomarkerId: 'vitd',
  },
  {
    id: 'apt-a1c-1',
    clinic: 'ნიმუში კლინიკა A',
    doctor: 'ენდოკრინოლოგი (ნიმუში)',
    date: '2026-05-18',
    status: 'completed',
    biomarkerId: 'hba1c',
  },
  {
    id: 'apt-a1c-2',
    clinic: 'ნიმუში კლინიკა C',
    doctor: 'დიაბეტის კაბინეტი (ნიმუში)',
    date: '2026-09-24',
    status: 'upcoming',
    biomarkerId: 'hba1c',
  },
  {
    id: 'apt-tsh-1',
    clinic: 'ნიმუში კლინიკა B',
    doctor: 'ენდოკრინოლოგი (ნიმუში)',
    date: '2026-03-22',
    status: 'completed',
    biomarkerId: 'tsh',
  },
  {
    id: 'apt-tsh-2',
    clinic: 'ნიმუში კლინიკა A',
    doctor: 'საკონტროლო ვიზიტი (ნიმუში)',
    date: '2026-09-18',
    status: 'upcoming',
    biomarkerId: 'tsh',
  },
];

export const GRANT_BUDGET = [
  { id: 'ocr', label: 'PDF ანალიზის პარსერი და OCR', amount: 11000, share: 37 },
  { id: 'proto', label: 'ვებ და მობილური პროტოტიპი', amount: 9000, share: 30 },
  { id: 'pilot', label: 'კლინიკური პილოტი და ტესტირება', amount: 6000, share: 20 },
  { id: 'sec', label: 'უსაფრთხოება და ინფრასტრუქტურა', amount: 4000, share: 13 },
];

// All 7 station theses strictly <= 12 Georgian words, standard hyphens only
export const JOURNEY_STATIONS: JourneyStationMeta[] = [
  {
    id: 1,
    title: '1. პრობლემა',
    thesis: 'გაფანტული PDF ანალიზები ართულებს მკურნალობის შედეგის დროში შეფასებას.',
    shortGoal: 'იპოვეთ ლაბორატორიული PDF ფაილი',
    defaultPose: 'thinking',
  },
  {
    id: 2,
    title: '2. იდეა',
    thesis: 'CuraNote აერთიანებს ლაბორატორიულ ანალიზებსა და დოზებს ერთ ხაზზე.',
    shortGoal: 'მიაბით დოზის შენიშვნა ანალიზს',
    defaultPose: 'thinking',
  },
  {
    id: 3,
    title: '3. პროდუქტი',
    thesis: 'ერთიანი გრაფიკი აჩვენებს პროგრესსა და რეგრესს დოზის შეცვლისას.',
    shortGoal: 'შეამოწმეთ ჩაწერის დეტალები',
    defaultPose: 'presenting',
  },
  {
    id: 4,
    title: '4. ბაზარი',
    thesis: 'ქრონიკული პაციენტები და მათი მომვლელები (ოჯახის წევრები, ვინც ვიზიტებსა და წამლებს აკონტროლებენ).',
    shortGoal: 'გადაიტანეთ ისტორია კლინიკებს შორის',
    defaultPose: 'thinking',
  },
  {
    id: 5,
    title: '5. Go-to-market',
    thesis: 'პირველი მომხმარებლის მოზიდვა',
    shortGoal: 'შეინახეთ გადამოწმების სცენარი',
    defaultPose: 'presenting',
  },
  {
    id: 6,
    title: '6. ბიზნესი',
    thesis: 'პრემიუმ გეგმა პაციენტებისთვის და ფიქსირებული B2B გამოწერა კლინიკებისთვის.',
    shortGoal: 'აირჩიეთ შემოსავლის მოდელი',
    defaultPose: 'thinking',
  },
  {
    id: 7,
    title: '7. გრანტი',
    thesis: '30,000 ლარი აფინანსებს OCR-ს, პროტოტიპსა და პილოტურ ტესტირებას.',
    shortGoal: 'ააწყვეთ გრანტის შეჯამება',
    defaultPose: 'presenting',
  },
];
