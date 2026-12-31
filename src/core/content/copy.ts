export const COPY = {
  brand: {
    name: 'أثر',
    enName: 'Athar',
    watermarkLine1: 'Athar',
    watermarkLine2: 'made with Obayed Alarif',
  },

  customSlots: {
    workspaceEmptyHeading: '',
    workspaceEmptySubtext: '',
    libraryEmptyHint: '',
  },

  nav: {
    files: 'الملفات',
    settings: 'الإعدادات',
    close: 'إغلاق',
    toggleLibrary: 'الملفات',
  },

  actions: {
    save: 'حفظ',
    delete: 'حذف',
    cancel: 'إلغاء',
    send: 'إرسال',
    stop: 'إيقاف',
    clearChat: 'مسح المحادثة',
    reupload: 'إعادة رفع',
    selectAll: 'تفعيل الكل',
    deselectAll: 'إلغاء الكل',
    testConnection: 'اختبار الاتصال',
    refreshModels: 'تحديث القائمة',
    deleteKey: 'حذف المفتاح',
    addFiles: 'إضافة ملفات',
    copy: 'نسخ',
    copied: 'تم النسخ',
  },

  studyModes: {
    summarize: 'تلخيص',
    simplify: 'شرح مبسّط',
    keyPoints: 'نقاط رئيسية',
    reviewQuestions: 'أسئلة مراجعة',
  },

  library: {
    title: 'الملفات',
    acceptedFormats: 'PDF · صور · TXT / MD',
    maxFilesBadge: 'الحد الأقصى 20',
    activeCountLabel: 'مفعّل',
    status: {
      uploading: 'جارٍ الرفع',
      processing: 'جارٍ المعالجة',
      ready: 'جاهز',
      expired: 'منتهي الصلاحية',
      error: 'خطأ',
    },
    toggleAria: 'تفعيل أو تعطيل الملف',
    emptyLabel: 'لا توجد ملفات',
    errors: {
      maxFilesReached: 'تم الوصول للحد الأقصى (20 ملفاً).',
      unsupportedType: 'نوع الملف غير مدعوم. المدعوم: PDF، صور، TXT، MD.',
      missingApiKey: 'يلزم إدخال مفتاح API في الإعدادات لرفع ملفات PDF والصور.',
      blobUnavailable: 'النسخة المحلية غير متوفرة لإعادة الرفع؛ أعد إضافة الملف.',
    },
  },

  chat: {
    inputPlaceholder: 'اكتب سؤالاً...',
    noActiveFilesWarning: 'فعّل ملفاً واحداً على الأقل لإرسال السؤال.',
    noApiKeyWarning: 'أضف مفتاح API في الإعدادات للبدء.',
    activeFilesIndicator: 'ملفات مفعّلة',
    streamingLabel: 'جارٍ الكتابة...',
    stoppedLabel: 'تم الإيقاف',
    sourcesLabel: 'المصادر',
    userRole: 'الطالب',
    assistantRole: 'أثر',
  },

  settings: {
    title: 'الإعدادات',
    apiKeyLabel: 'مفتاح API',
    apiKeyPlaceholder: 'AIza...',
    apiKeySavedHint: 'يُحفظ المفتاح محلياً في المتصفح ويُستخدم فقط للاتصال المباشر مع Google دون خادم وسيط.',
    modelLabel: 'الموديل',
    connectionLabel: 'حالة الاتصال',
    connectionStates: {
      idle: 'غير مختبر',
      testing: 'جارٍ الاختبار',
      connected: 'متصل',
      error: 'فشل الاتصال',
    },
    keySavedStatus: 'تم الحفظ محلياً',
    keyDeletedStatus: 'تم حذف المفتاح',
  },

  errors: {
    invalidKey: 'مفتاح API غير صالح أو غير مفعّل.',
    quotaExceeded: 'تم تجاوز حد الطلبات أو الحصة المتاحة للموديل.',
    fileExpired: 'انتهت صلاحية أحد الملفات المفعّلة (48 ساعة). أعد رفعه من المكتبة.',
    networkError: 'تعذّر الاتصال بخادم Google. تحقق من الشبكة.',
    uploadFailed: 'تعذّر رفع الملف إلى Gemini Files API.',
    unknownError: 'حدث خطأ غير متوقع أثناء تنفيذ الطلب.',
  },
} as const;