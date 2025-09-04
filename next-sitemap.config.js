/** @type {import('next-sitemap').IConfig} */
module.exports = {
    siteUrl: 'https://personalized-mealplanner.vercel.app/',
    generateRobotsTxt: true,
    sitemapSize: 7000,
    changefreq: 'weekly',
    priority: 0.7,
    exclude: ['/server-sitemap.xml'],
    robotsTxtOptions: {
      policies: [{ userAgent: '*', allow: '/' }],
    },
  };
  