import React, { useEffect } from 'react';
import { LAB_FAQS } from '../../data/labFaqs.js';
import { BLOG_ARTICLES } from '../../data/blogArticles.js';

export default function SeoHead({ currentTab, selectedArticleSlug = null }) {
  useEffect(() => {
    let title = 'Power Systems Lab - Interactive Electrical Protection & IEC/IEEE TCC Simulators';
    let description = 'Interactive electrical engineering simulators for IEC 60269 fuses, IEC 60898 MCB curves, IEC 60947-2 MCCB/ACB, ANSI 51 relays, 0.3s selectivity, and IEEE 1584 arc flash.';
    let keywords = 'fuse simulator, MCB tripping curve, selectivity calculator, electrical protection, IEC 60269, IEC 60898, IEC 60947-2, IEEE 1584, arc flash calculator, time current curve';
    let canonicalUrl = window.location.origin + window.location.pathname;
    let schemaJson = null;

    if (currentTab === 'blog') {
      if (selectedArticleSlug) {
        const article = BLOG_ARTICLES.find((a) => a.slug === selectedArticleSlug);
        if (article) {
          title = `${article.title} - Power Systems Lab`;
          description = article.subtitle || article.content.slice(0, 160);
          keywords = `${article.tags.join(', ')}, electrical engineering blog, power systems guide`;
          
          schemaJson = {
            '@context': 'https://schema.org',
            '@type': 'TechArticle',
            headline: article.title,
            description: article.subtitle,
            author: {
              '@type': 'Person',
              name: article.author.name,
              jobTitle: article.author.role
            },
            datePublished: '2026-08-24T00:00:00Z',
            publisher: {
              '@type': 'Organization',
              name: 'LiveSimulators — Power Systems Lab',
              url: 'https://livesimulators.com/lab/power-systems-lab/',
              logo: {
                '@type': 'ImageObject',
                url: `${window.location.origin}/icon.svg`
              }
            },
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': canonicalUrl
            }
          };
        }
      } else {
        title = 'Electrical Engineering Articles & Protection Guides - Power Systems Lab';
        description = 'Expert technical articles on fuse vs MCB vs MCCB, B/C/D trip curves, 0.3s selectivity grading, IEEE 1584 arc flash, and transformer inrush protection.';
        keywords = 'electrical protection articles, MCB curve guide, selectivity 0.3s rule, arc flash IEEE 1584 guide, transformer inrush 87T';
      }
    } else if (currentTab === 'standards') {
      title = 'IEC & IEEE Electrical Standards Validation Registry - Power Systems Lab';
      description = 'Explore technical specifications, formulas, and ETAP benchmark test cases for IEC 60269, IEC 60898, IEC 60947-2, IEC 60255, and IEEE 1584.';
      keywords = 'IEC standards, ETAP benchmark, IEC 60269, IEC 60898, IEC 60909, IEEE 1584, electrical validation';
    } else if (currentTab === 'templates') {
      title = 'Single Line Diagram (SLD) Protection Templates - Power Systems Lab';
      description = 'Pre-configured single line diagram (SLD) protection coordination templates: Hospital Essential, Data Center Tier IV, Industrial MV/LV, and Solar PV.';
      keywords = 'SLD templates, single line diagram, protection coordination templates, hospital electrical design, data center SLD';
    } else if (currentTab === 'certificates') {
      title = 'Electrical Protection Engineer Certification Exams - Power Systems Lab';
      description = 'Test your skills in low-voltage electrical protection, earn peer-reviewed verified engineer certificates, and master time-current curve coordination.';
      keywords = 'protection certification, electrical engineering exam, power systems certificate, IEC protection test';
    } else if (LAB_FAQS[currentTab]) {
      const labInfo = LAB_FAQS[currentTab];
      title = labInfo.pageTitle;
      description = labInfo.metaDesc;
      keywords = labInfo.keywords;

      // Build Schema.org FAQPage JSON-LD
      schemaJson = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: labInfo.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a
          }
        }))
      };
    }

    // Update document title
    document.title = title;

    // Helper to update or create meta tags
    const setMeta = (name, content, isProperty = false) => {
      let element = isProperty
        ? document.querySelector(`meta[property="${name}"]`)
        : document.querySelector(`meta[name="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        if (isProperty) element.setAttribute('property', name);
        else element.setAttribute('name', name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    const ogImageUrl = `${window.location.origin}/icon.svg`;

    setMeta('description', description);
    setMeta('keywords', keywords);
    setMeta('og:title', title, true);
    setMeta('og:description', description, true);
    setMeta('og:url', canonicalUrl, true);
    setMeta('og:image', ogImageUrl, true);
    setMeta('og:type', currentTab === 'blog' && selectedArticleSlug ? 'article' : 'website', true);
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);
    setMeta('twitter:image', ogImageUrl);

    // Update canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    // Update or remove JSON-LD schema script
    let schemaScript = document.getElementById('psl-structured-schema');
    if (schemaJson) {
      if (!schemaScript) {
        schemaScript = document.createElement('script');
        schemaScript.id = 'psl-structured-schema';
        schemaScript.type = 'application/ld+json';
        document.head.appendChild(schemaScript);
      }
      schemaScript.textContent = JSON.stringify(schemaJson, null, 2);
    } else if (schemaScript) {
      schemaScript.remove();
    }
  }, [currentTab, selectedArticleSlug]);

  return null;
}
