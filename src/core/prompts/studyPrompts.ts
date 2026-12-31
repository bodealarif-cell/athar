import { AtharFile } from '../types/file';
import { StudyMode } from '../types/chat';

export type GeminiContentPart =
  | { text: string }
  | { file_data: { mime_type: string; file_uri: string } };

export function buildSystemInstruction(): string {
  return [
    'أنت مساعد مذاكرة أكاديمي داخل تطبيق "أثر".',
    'القواعد الصارمة للإجابة:',
    '1. اعتمد حصرياً على الملفات المرجعية المفعّلة والمرفقة في رسالة الطالب الحالية فقط.',
    '2. اذكر اسم الملف المصدر صراحةً بجانب كل معلومة أو فقرة مستخلصة بالصيغة: [المصدر: اسم_الملف].',
    '3. إذا لم تتوفر الإجابة في الملفات المفعّلة، صرّح بوضوح أن المعلومة غير موجودة في الملفات المفعّلة دون اختلاق أو استنتاج خارجي.',
    '4. نسّق الإجابة بأسلوب تحريري واضح ومريح للقراءة: عناوين متدرجة، قوائم مرتبة، جداول عند الحاجة، وصيغ رياضية بصيغة LaTeX ($...$ للمعادلات السطرية و $$...$$ للمعادلات المستقلة).',
    '5. التزم بلغة سؤال الطالب مع الحفاظ على المصطلحات العلمية الأصلية عند الضرورة.',
  ].join('\n');
}

export function buildModePrefix(mode?: StudyMode): string {
  switch (mode) {
    case 'summarize':
      return 'المطلوب: تلخيص منظم وشامل للمحتوى الأساسي في الملفات المفعّلة مع إسناد المصادر.\n';
    case 'simplify':
      return 'المطلوب: شرح مبسّط وواضح للمفاهيم في الملفات المفعّلة مع أمثلة توضيحية من داخل الملفات نفسها وإسناد المصادر.\n';
    case 'keyPoints':
      return 'المطلوب: استخراج النقاط الرئيسية والمفاهيم المحورية في شكل قائمة مركّزة مع إسناد كل نقطة لمصدرها.\n';
    case 'reviewQuestions':
      return 'المطلوب: إعداد أسئلة مراجعة متنوعة مع إجاباتها النموذجية المبنية على الملفات المفعّلة وإسناد كل سؤال لمصدره.\n';
    default:
      return '';
  }
}

export function buildActiveFilesParts(activeFiles: AtharFile[]): GeminiContentPart[] {
  const parts: GeminiContentPart[] = [];

  for (const file of activeFiles) {
    if (file.category === 'text' && typeof file.textContent === 'string') {
      parts.push({
        text: `ملف مرجعي مفعّل — اسم الملف: "${file.name}"\n--- بداية المحتوى ---\n${file.textContent}\n--- نهاية المحتوى ---`,
      });
    } else if (file.fileUri) {
      parts.push({
        text: `ملف مرجعي مفعّل — اسم الملف: "${file.name}"`,
      });
      parts.push({
        file_data: {
          mime_type: file.mimeType,
          file_uri: file.fileUri,
        },
      });
    }
  }

  return parts;
}