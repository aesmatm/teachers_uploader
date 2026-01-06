import {
  BookOpen,
  Calculator,
  FlaskConical,
  Globe,
  Languages,
  Palette,
  Monitor,
  Music,
  Activity,
  Scroll,
  Atom,
  Dna,
  BookMarked,
  GraduationCap,
  Backpack,
  Shapes,
  Pencil,
  Ruler,
  Library,
  FileText,
  FileSpreadsheet,
  FileImage,
  FileVideo,
  FileQuestion,
  File,
} from 'lucide-react';

export const getSubjectIcon = (name: string, size: number = 32, color: string = 'currentColor') => {
  const normalizedName = name.toLowerCase();

  // Mathematics / الرياضيات
  if (normalizedName.includes('math') || normalizedName.includes('رياضيات') || normalizedName.includes('حساب')) {
    return <Calculator size={size} color={color} />;
  }

  // Science / العلوم (General)
  if (normalizedName.includes('science') || normalizedName.includes('علوم')) {
    return <FlaskConical size={size} color={color} />;
  }

  // Physics / الفيزياء
  if (normalizedName.includes('physics') || normalizedName.includes('فيزياء')) {
    return <Atom size={size} color={color} />;
  }

  // Chemistry / الكيمياء
  if (normalizedName.includes('chemistry') || normalizedName.includes('كيمياء')) {
    return <FlaskConical size={size} color={color} />;
  }

  // Biology / الأحياء
  if (normalizedName.includes('biology') || normalizedName.includes('أحياء')) {
    return <Dna size={size} color={color} />;
  }

  // English / الإنجليزية
  if (normalizedName.includes('english') || normalizedName.includes('انجليز') || normalizedName.includes('إنجليز')) {
    return <Languages size={size} color={color} />;
  }

  // Arabic / العربية
  if (normalizedName.includes('arabic') || normalizedName.includes('عرب') || normalizedName.includes('لغتي')) {
    return <BookOpen size={size} color={color} />;
  }

  // History / التاريخ
  if (normalizedName.includes('history') || normalizedName.includes('تاريخ')) {
    return <Scroll size={size} color={color} />;
  }

  // Geography / الجغرافيا
  if (normalizedName.includes('geography') || normalizedName.includes('جغرافيا')) {
    return <Globe size={size} color={color} />;
  }

  // Social Studies / دراسات
  if (normalizedName.includes('social') || normalizedName.includes('دراسات') || normalizedName.includes('اجتماعيات')) {
    return <Globe size={size} color={color} />;
  }

  // Computer / الحاسب
  if (normalizedName.includes('computer') || normalizedName.includes('حاسب') || normalizedName.includes('تقنية')) {
    return <Monitor size={size} color={color} />;
  }

  // Art / فنية
  if (normalizedName.includes('art') || normalizedName.includes('فني') || normalizedName.includes('رسم')) {
    return <Palette size={size} color={color} />;
  }

  // Music / موسيقى
  if (normalizedName.includes('music') || normalizedName.includes('موسيقى')) {
    return <Music size={size} color={color} />;
  }

  // Sports / رياضة
  if (normalizedName.includes('sport') || normalizedName.includes('رياضة') || normalizedName.includes('بدنية')) {
    return <Activity size={size} color={color} />;
  }

  // Religion / دين / إسلامية
  if (normalizedName.includes('religion') || normalizedName.includes('دين') || normalizedName.includes('إسلام') || normalizedName.includes('قرآن') || normalizedName.includes('توحيد') || normalizedName.includes('فقه') || normalizedName.includes('حديث')) {
    return <BookMarked size={size} color={color} />;
  }

  // Default
  return <Library size={size} color={color} />;
};

export const getGradeIcon = (name: string, size: number = 32, color: string = 'currentColor') => {
  const normalizedName = name.toLowerCase();

  // KG / رياض أطفال
  if (normalizedName.includes('kg') || normalizedName.includes('kindergarten') || normalizedName.includes('روضة') || normalizedName.includes('تمهيدي')) {
    return <Shapes size={size} color={color} />;
  }

  // Primary / ابتدائي (Grades 1-6)
  if (
    normalizedName.includes('primary') || 
    normalizedName.includes('ابتدائي') || 
    normalizedName.includes('أول') || 
    normalizedName.includes('ثاني') || 
    normalizedName.includes('ثالث') ||
    normalizedName.includes('1') || 
    normalizedName.includes('2') || 
    normalizedName.includes('3')
  ) {
    return <Backpack size={size} color={color} />;
  }

  // Middle / متوسط (Grades 7-9)
  if (
    normalizedName.includes('middle') || 
    normalizedName.includes('متوسط') || 
    normalizedName.includes('إعدادي') ||
    normalizedName.includes('رابع') || 
    normalizedName.includes('خامس') || 
    normalizedName.includes('سادس') ||
    normalizedName.includes('4') || 
    normalizedName.includes('5') || 
    normalizedName.includes('6')
  ) {
    return <Pencil size={size} color={color} />;
  }

  // High / ثانوي (Grades 10-12)
  if (
    normalizedName.includes('high') || 
    normalizedName.includes('secondary') || 
    normalizedName.includes('ثانوي') ||
    normalizedName.includes('سابع') || 
    normalizedName.includes('ثامن') || 
    normalizedName.includes('تاسع') ||
    normalizedName.includes('7') || 
    normalizedName.includes('8') || 
    normalizedName.includes('9') ||
    normalizedName.includes('10') || 
    normalizedName.includes('11') || 
    normalizedName.includes('12')
  ) {
    return <Ruler size={size} color={color} />;
  }
  
  // Graduation / University
  if (normalizedName.includes('university') || normalizedName.includes('جامعة') || normalizedName.includes('تخرج')) {
      return <GraduationCap size={size} color={color} />;
  }

  // Default
  return <GraduationCap size={size} color={color} />;
};

export const getFileIcon = (fileType: string, size: number = 32, color: string = 'currentColor') => {
  const type = fileType.toLowerCase();

  if (type === 'pdf' || type.includes('pdf')) {
    return <FileText size={size} color={color} />;
  }
  
  if (type === 'video' || type.includes('video') || type.includes('mp4') || type.includes('mov')) {
    return <FileVideo size={size} color={color} />;
  }
  
  if (type === 'image' || type.includes('image') || type.includes('jpg') || type.includes('png') || type.includes('jpeg')) {
    return <FileImage size={size} color={color} />;
  }
  
  if (type === 'worksheet' || type.includes('worksheet') || type.includes('doc') || type.includes('word')) {
    return <FileText size={size} color={color} />;
  }
  
  if (type === 'exam' || type.includes('exam') || type.includes('quiz') || type.includes('test')) {
    return <FileQuestion size={size} color={color} />;
  }
  
  if (type.includes('xls') || type.includes('sheet') || type.includes('excel')) {
    return <FileSpreadsheet size={size} color={color} />;
  }

  return <File size={size} color={color} />;
};
