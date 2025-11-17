# BETOBE Industry and Market Report Questionnaire

A minimalist, single-page website featuring a comprehensive business questionnaire for import and distribution companies.

## Features

- **Minimalist Design**: Clean, professional aesthetic with generous white space
- **Comprehensive Questionnaire**: 7 sections covering all aspects of import/distribution business
- **Responsive Layout**: Optimized for desktop, tablet, and mobile devices
- **Form Validation**: Client-side validation with user-friendly error messages
- **Data Storage**: Integrated with Supabase for secure form data storage
- **Analytics**: Form interaction tracking and completion metrics
- **Coming Soon Section**: Teaser for AI-Powered Pricing Optimization Tool

## Project Structure

```
├── index.html              # Main HTML structure
├── styles.css              # CSS styling with minimalist aesthetic
├── script.js               # JavaScript functionality and form handling
├── vercel.json             # Vercel deployment configuration
└── supabase/
    └── migrations/
        └── 001_create_questionnaire_responses.sql  # Database schema
```

## Questionnaire Sections

1. **Business Profile**: Product categories, annual volume, customer base
2. **Supplier Relationships**: Sourcing locations, pricing review frequency
3. **Logistics & Shipping**: Main challenges and pain points
4. **Inventory Management**: Tracking methods, turnover rates
5. **Cost Structure & Pricing**: Pricing methods, adjustment frequency
6. **Technology & Processes**: Automation levels across business processes
7. **Challenges & Improvement**: Top 3 supply chain pain points

## Setup Instructions

### Local Development

1. **Clone or download the project files**
2. **Open `index.html` in a web browser** for basic functionality
3. **For full functionality with data storage**, configure Supabase:
   - The project is already connected to Supabase
   - Database schema is already set up
   - Form submissions will be automatically stored

### Supabase Configuration

The project is pre-configured with:
- **Project URL**: `https://cbilhubdbwwolmowootb.supabase.co`
- **Database**: `questionnaire_responses` table with all necessary fields
- **Security**: Row Level Security (RLS) enabled with appropriate policies
- **Permissions**: Anonymous users can submit forms

### Environment Variables

For local development, the Supabase configuration is hardcoded in `script.js`. For production deployment, consider using environment variables for enhanced security.

## Deployment

### Vercel Deployment (Recommended)

1. **Connect to Vercel**: The project includes `vercel.json` configuration
2. **Deploy**: Use Vercel CLI or connect your Git repository
3. **Environment**: No build step required - static files only

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Alternative Deployment Options

- **GitHub Pages**: Upload files to a GitHub repository and enable Pages
- **Netlify**: Drag and drop the project folder to Netlify
- **Any static hosting**: Upload the HTML, CSS, and JS files

## Form Data Management

### Viewing Submissions

Submissions are stored in the Supabase database and can be accessed through:
- **Supabase Dashboard**: Direct database queries
- **API Endpoints**: Programmatic access using the service role key
- **Export**: CSV export functionality (can be added)

### Data Structure

Each form submission includes:
- All questionnaire responses
- Timestamp and user agent information
- Form completion analytics
- IP address (for security and analytics)

## Customization

### Logo Replacement

Replace the placeholder logo in `index.html`:
```html
<!-- Current placeholder -->
<svg width="120" height="60" viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg">
    <rect width="120" height="60" fill="#2563eb" rx="8"/>
    <text x="60" y="35" font-family="Arial, sans-serif" font-size="16" font-weight="bold" text-anchor="middle" fill="white">BETOBE</text>
</svg>
```

### Color Scheme

The design uses a professional blue color scheme defined in CSS variables:
```css
--primary-blue: #2563eb;
--primary-blue-dark: #1d4ed8;
--primary-blue-light: #3b82f6;
```

### Form Fields

To modify questionnaire questions:
1. Update the HTML structure in `index.html`
2. Adjust the JavaScript data mapping in `script.js`
3. Update the database schema if needed

## Browser Compatibility

- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)
- ✅ Mobile browsers

## Performance

- **Optimized CSS**: Minimal, efficient styling
- **No external dependencies**: Pure HTML, CSS, and JavaScript
- **Fast loading**: Small file sizes, optimized for speed
- **SEO friendly**: Semantic HTML structure

## Security

- **Content Security Policy**: Configured in Vercel deployment
- **XSS Protection**: Built-in browser protections
- **Data Validation**: Client and server-side validation
- **Secure Storage**: Supabase with proper access controls

## Support

For technical support or customization requests, please refer to the deployment platform documentation or contact the development team.

## License

This project is proprietary to BETOBE. All rights reserved.