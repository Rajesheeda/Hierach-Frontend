# HierachAI Website

A modern, responsive static website for HierachAI showcasing AI-driven services, AI-Agents, AI-workflows, and paid training programs.

## Features

- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Modern UI**: Clean, professional design with smooth animations
- **Service Showcase**: Highlights AI-Driven services, AI-Agents, and AI-workflows
- **Training Section**: Information about paid training programs
- **Contact Section**: Easy way for visitors to get in touch

## Files Structure

```
Hierach-Frontend/
├── index.html      # Main HTML file
├── styles.css      # Stylesheet with modern design
├── script.js       # JavaScript for interactivity
└── README.md       # This file
```

## Deployment to GoDaddy

### Option 1: Using GoDaddy Website Builder (if applicable)
1. Log in to your GoDaddy account
2. Access your website builder
3. Upload the `index.html` file or copy its content
4. Add the CSS and JavaScript files

### Option 2: Using GoDaddy File Manager (Recommended)
1. Log in to your GoDaddy account
2. Navigate to **My Products** → **Web Hosting** → **Manage**
3. Open **File Manager**
4. Navigate to your website's root directory (usually `public_html` or `www`)
5. Upload all three files:
   - `index.html`
   - `styles.css`
   - `script.js`
6. Ensure `index.html` is in the root directory
7. Your website should now be live at https://hierachai.com/

### Option 3: Using FTP
1. Use an FTP client (FileZilla, WinSCP, etc.)
2. Connect to your GoDaddy hosting using your FTP credentials
3. Navigate to the `public_html` or `www` directory
4. Upload all three files
5. Your website will be live immediately

## Customization

- **Colors**: Edit the CSS variables in `styles.css` (lines 5-11) to change the color scheme
- **Content**: Modify the text in `index.html` to update service descriptions
- **Contact Info**: Update the contact section in `index.html` with your actual contact details

## Browser Support

This website works on all modern browsers:
- Chrome
- Firefox
- Safari
- Edge
- Opera

## Notes

- Make sure all three files (`index.html`, `styles.css`, `script.js`) are uploaded to the same directory
- The website is fully static and doesn't require any server-side processing
- All animations and interactions are handled client-side with JavaScript

