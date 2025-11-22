# How to View and Deploy Your HierachAI Website

## 📱 How to View Your Website Locally (Right Now)

### Method 1: Direct Browser Opening (Easiest)
1. Navigate to your project folder: `C:\Hierach-Frontend\Hierach-Frontend`
2. Double-click on `index.html`
3. It will open in your default web browser
4. **Note**: Some features may work better with Method 2 below

### Method 2: Using a Local Server (Recommended)
1. Open PowerShell or Command Prompt
2. Navigate to your project folder:
   ```powershell
   cd "C:\Hierach-Frontend\Hierach-Frontend"
   ```
3. Start a simple HTTP server:
   
   **If you have Python installed:**
   ```powershell
   python -m http.server 8000
   ```
   
   **Or if you have Node.js installed:**
   ```powershell
   npx http-server -p 8000
   ```
   
4. Open your browser and go to: `http://localhost:8000`
5. Press `Ctrl+C` in the terminal to stop the server when done

---

## 🚀 How to Deploy to GoDaddy (Make it Live)

### Step-by-Step Instructions:

#### Step 1: Access GoDaddy File Manager
1. Log in to your **GoDaddy account** at [godaddy.com](https://godaddy.com)
2. Click on **My Products** (top right)
3. Find your **Web Hosting** plan and click **Manage**
4. In the hosting dashboard, look for **File Manager** and click it
   - It might be under "Files" or "cPanel" section

#### Step 2: Navigate to Your Website Root Directory
1. In File Manager, you'll see folders like:
   - `public_html` (most common)
   - `www`
   - `httpdocs`
   - Or a folder with your domain name
2. **Open the root folder** (usually `public_html`)
   - This is where your website files should go
   - Files here will be accessible at `https://hierachai.com/`

#### Step 3: Upload Your Files
1. **Delete any existing files** in the root directory (if you want a fresh start)
   - Look for old `index.html` or other files
   - Select them and delete

2. **Upload your new files:**
   - Click the **Upload** button (usually at the top)
   - Select these 4 files from your computer:
     - `index.html`
     - `styles.css`
     - `script.js`
     - `logo.svg`
   - Wait for upload to complete (usually takes a few seconds)

#### Step 4: Verify Your Files
1. Make sure all 4 files are in the root directory:
   - ✅ `index.html`
   - ✅ `styles.css`
   - ✅ `script.js`
   - ✅ `logo.svg`
2. They should all be in the same folder (the root/public_html folder)

#### Step 5: Test Your Website
1. Open a new browser tab
2. Go to: **https://hierachai.com/**
3. Your website should now be live! 🎉

---

## 🔧 Alternative: Using FTP (If File Manager Doesn't Work)

### If you prefer FTP or File Manager isn't available:

1. **Get FTP Credentials:**
   - In GoDaddy hosting dashboard, find **FTP** section
   - Note down:
     - FTP Host/Server (e.g., `ftp.hierachai.com`)
     - FTP Username
     - FTP Password

2. **Use an FTP Client:**
   - Download **FileZilla** (free): [filezilla-project.org](https://filezilla-project.org)
   - Or use **WinSCP** (Windows): [winscp.net](https://winscp.net)

3. **Connect and Upload:**
   - Enter your FTP credentials
   - Connect to the server
   - Navigate to `public_html` folder
   - Upload all 4 files (`index.html`, `styles.css`, `script.js`, `logo.svg`)
   - Your website will be live immediately

---

## ✅ Quick Checklist Before Deploying

- [ ] All 4 files are ready: `index.html`, `styles.css`, `script.js`, `logo.svg`
- [ ] You've tested the website locally and it looks good
- [ ] You have your GoDaddy login credentials
- [ ] You know which folder is your website root (`public_html` or similar)

---

## 🆘 Troubleshooting

### Website shows old content?
- **Clear your browser cache**: Press `Ctrl+Shift+Delete` and clear cached images/files
- **Wait a few minutes**: Sometimes changes take 5-10 minutes to propagate

### Website shows "Index of" or file list?
- Make sure `index.html` is in the root folder, not in a subfolder
- Check the file is named exactly `index.html` (lowercase)

### Styles not loading?
- Make sure `styles.css` is in the same folder as `index.html`
- Check file names match exactly (case-sensitive on some servers)

### Need to update content later?
- Just edit the files on your computer
- Re-upload them to GoDaddy (they'll replace the old ones)
- Clear browser cache to see changes

---

## 📞 Need Help?

If you encounter any issues:
1. Check that all files are uploaded correctly
2. Verify file names match exactly
3. Make sure files are in the root directory, not a subfolder
4. Try clearing browser cache or using incognito mode

Your website is ready to go live! 🚀

