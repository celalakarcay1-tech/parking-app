# Vercel'e Deploy Etme Rehberi

## Yöntem 1: Vercel CLI ile (Önerilen)

### Adımlar:

1. **Vercel CLI'yi yükleyin:**
   ```bash
   npm install -g vercel
   ```

2. **Vercel'e giriş yapın:**
   ```bash
   vercel login
   ```

3. **Projeyi deploy edin:**
   ```bash
   vercel
   ```
   
   İlk seferinde sorular soracak:
   - Set up and deploy? → **Y** (Evet)
   - Which scope? → Vercel hesabınızı seçin
   - Link to existing project? → **N** (Hayır)
   - Project name? → **parking-app** (veya istediğiniz isim)
   - Directory? → **.** (nokta - mevcut dizin)
   - Override settings? → **N** (Hayır)

4. **Production'a deploy edin:**
   ```bash
   vercel --prod
   ```

5. **Link'i alın:**
   Deploy tamamlandıktan sonra size bir link verecek (örn: `https://parking-app-xxx.vercel.app`)

---

## Yöntem 2: GitHub + Vercel Dashboard

### Adımlar:

1. **GitHub'a push edin:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/KULLANICI_ADI/parking-app.git
   git push -u origin main
   ```

2. **Vercel Dashboard'a gidin:**
   - https://vercel.com adresine gidin
   - "Add New Project" butonuna tıklayın
   - GitHub repository'nizi seçin
   - Vercel otomatik olarak Angular projesini algılayacak
   - "Deploy" butonuna tıklayın

3. **Link'i alın:**
   Deploy tamamlandıktan sonra projenize bir link verilecek

---

## Önemli Notlar:

- ✅ `vercel.json` dosyası zaten oluşturuldu
- ✅ Build output: `dist/parking-app/browser`
- ✅ SPA routing için rewrite rules eklendi
- ✅ Production build otomatik olarak yapılacak

## Sorun Giderme:

Eğer deploy sırasında hata alırsanız:
1. `npm run build` komutunu local'de çalıştırın
2. Build başarılı olursa, Vercel'de de çalışmalı
3. Hata mesajını kontrol edin ve gerekirse `vercel.json` dosyasını güncelleyin

