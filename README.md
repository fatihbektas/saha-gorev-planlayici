# Saha Görev Planlayıcı

Anketörlerin ve kontrolörlerin saha görevlerini planlamak için tek dosyalık tarayıcı uygulaması.

## Özellikler
- Haftalık ve aylık görev çizelgesi, sürükle-bırak atama, geri al / yinele
- Personel (Anketör / Kontrolör), araç ve takım listeleri
- Dönem kodları (21, 22, 41-44), tarihe göre günlere otomatik yerleşim, dönem renk paleti
- Günlük notlar (gün ve yerleşim yeri bazında)
- Defterler: ilçe bazında, ay ve dönem (21/22) için 12 aylık anketör ataması
- Denetim kuralları (çifte atama, izin, araç bakımı, kapasite, ardışık saha günü, defter yetkisi)
- Personel ve dönem raporları, A4 yatay yazdırma

## Kullanım
`index.html` dosyasını Edge veya Chrome ile açmak yeterli, internet gerekmez. Veri tarayıcının localStorage alanında tutulur. Notlar sayfasının altındaki Yedekleme bölümünden .json yedek indirip geri yükleyebilirsin.

## Notlar
`src/` altında derleme için parça dosyalar bulunur. Önek ve defter numaraları örnektir.
