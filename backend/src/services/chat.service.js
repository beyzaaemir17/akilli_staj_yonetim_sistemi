// Chatbot Service - Basit kurallı cevaplar
export const getChatResponse = (message, userRole = 'student') => {
  const lowerMessage = message.toLowerCase().trim();

  // Hoş geldin mesajları
  if (lowerMessage.includes('merhaba') || lowerMessage.includes('selam') || lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
    return {
      response: `Merhaba! Staj yönetim sistemi chatbot'una hoş geldiniz. Size nasıl yardımcı olabilirim?`,
      suggestions: [
        'Başvuru nasıl yapılır?',
        'Doküman yükleme',
        'Durum sorgulama',
        'Profil güncelleme'
      ]
    };
  }

  // Başvuru ile ilgili sorular
  if (lowerMessage.includes('başvuru') || lowerMessage.includes('application') || lowerMessage.includes('staj başvurusu')) {
    if (userRole === 'student') {
      return {
        response: 'Yeni bir staj başvurusu oluşturmak için sol menüden "Başvuru Oluştur" seçeneğine tıklayın. Başvurunuzda firma bilgileri, başlangıç-bitiş tarihleri ve staj türü gibi bilgileri doldurmanız gerekecektir.',
        suggestions: ['Başvurumu nasıl görebilirim?', 'Başvuru durumu nedir?']
      };
    } else {
      return {
        response: 'Başvuruları görmek ve yönetmek için ilgili panelinizden "Başvurular" bölümüne gidebilirsiniz.',
        suggestions: []
      };
    }
  }

  // Doküman ile ilgili sorular
  if (lowerMessage.includes('doküman') || lowerMessage.includes('belge') || lowerMessage.includes('dosya') || lowerMessage.includes('cv') || lowerMessage.includes('document')) {
    return {
      response: 'Doküman yüklemek için "Doküman Yükle" sayfasına gidin. CV, afiş, rapor gibi belgelerinizi yükleyebilirsiniz. Yüklediğiniz belgeler başvurularınızda kullanılabilir.',
      suggestions: ['Hangi belgeleri yüklemeliyim?', 'Belge boyutu limiti var mı?']
    };
  }

  // Durum sorgulama
  if (lowerMessage.includes('durum') || lowerMessage.includes('status') || lowerMessage.includes('başvurum')) {
    if (userRole === 'student') {
      return {
        response: 'Başvurularınızın durumunu görmek için "Başvurularım" sayfasına gidin. Burada tüm başvurularınızın onay durumunu, firma ve danışman geri bildirimlerini görebilirsiniz.',
        suggestions: ['Başvurumu nasıl düzenlerim?']
      };
    } else {
      return {
        response: 'Başvuru durumlarını görmek için ilgili panelinizden "Başvurular" veya "Onaylar" bölümüne gidebilirsiniz.',
        suggestions: []
      };
    }
  }

  // Profil ile ilgili
  if (lowerMessage.includes('profil') || lowerMessage.includes('profile') || lowerMessage.includes('bilgilerim')) {
    return {
      response: 'Profil bilgilerinizi güncellemek için sol menüden "Profil" sayfasına gidin. Burada kişisel bilgilerinizi, iletişim bilgilerinizi ve şifrenizi değiştirebilirsiniz.',
      suggestions: []
    };
  }

  // Bildirimler
  if (lowerMessage.includes('bildirim') || lowerMessage.includes('notification') || lowerMessage.includes('haber')) {
    return {
      response: 'Bildirimlerinizi görmek için üst menüdeki bildirim ikonuna tıklayın veya "Bildirimler" sayfasına gidin. Yeni başvuru durumları, onaylar ve önemli güncellemeler burada görüntülenir.',
      suggestions: []
    };
  }

  // Yardım
  if (lowerMessage.includes('yardım') || lowerMessage.includes('help') || lowerMessage.includes('nasıl')) {
    return {
      response: 'Size şu konularda yardımcı olabilirim:\n\n• Staj başvurusu oluşturma\n• Doküman yükleme\n• Başvuru durumu sorgulama\n• Profil güncelleme\n• Bildirimler\n\nHangi konuda yardıma ihtiyacınız var?',
      suggestions: ['Başvuru nasıl yapılır?', 'Doküman yükleme', 'Durum sorgulama']
    };
  }

  // Teşekkür
  if (lowerMessage.includes('teşekkür') || lowerMessage.includes('teşekkürler') || lowerMessage.includes('sağol') || lowerMessage.includes('thanks') || lowerMessage.includes('thank you')) {
    return {
      response: 'Rica ederim! Başka bir konuda yardımcı olmamı ister misiniz?',
      suggestions: []
    };
  }

  // Veda
  if (lowerMessage.includes('görüşürüz') || lowerMessage.includes('hoşça kal') || lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
    return {
      response: 'Görüşmek üzere! İyi çalışmalar dilerim.',
      suggestions: []
    };
  }

  // Bilinmeyen mesajlar için varsayılan cevap
  return {
    response: 'Üzgünüm, bu konuda size tam olarak yardımcı olamadım. Lütfen sorunuzu farklı bir şekilde sorun veya aşağıdaki konulardan birini seçin.',
    suggestions: [
      'Başvuru nasıl yapılır?',
      'Doküman yükleme',
      'Durum sorgulama',
      'Profil güncelleme',
      'Yardım'
    ]
  };
};

