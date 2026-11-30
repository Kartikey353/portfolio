import React from 'react';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet';
import { useLocation } from '@reach/router';
import { useStaticQuery, graphql } from 'gatsby';

// https://www.gatsbyjs.com/docs/add-seo-component/

const Head = ({ title, description, image, article, datePublished }) => {
  const { pathname } = useLocation();

  const { site } = useStaticQuery(
    graphql`
      query {
        site {
          siteMetadata {
            defaultTitle: title
            defaultDescription: description
            siteUrl
            defaultImage: image
            twitterUsername
            keywords
          }
        }
      }
    `,
  );

  const { defaultTitle, defaultDescription, siteUrl, defaultImage, twitterUsername, keywords } =
    site.siteMetadata;

  const seo = {
    title: title || defaultTitle,
    description: description || defaultDescription,
    image: `${siteUrl}${image || defaultImage}`,
    url: `${siteUrl}${pathname}`,
  };

  return (
    <Helmet
      title={title}
      defaultTitle={seo.title}
      titleTemplate={pathname === '/' ? '%s' : `%s | ${defaultTitle}`}>
      <html lang="en" />

      <meta name="description" content={seo.description} />
      <meta name="image" content={seo.image} />
      <meta name="keywords" content={keywords.join(', ')} />
      <link rel="canonical" href={seo.url} />

      <meta property="og:title" content={seo.title} />
      <meta property="og:site_name" content="Kartikey Bhardwaj" />
      <meta property="og:locale" content="en_US" />
      <meta property="og:description" content={seo.description} />
      <meta property="og:image" content={seo.image} />
      <meta property="og:url" content={seo.url} />
      <meta property="og:type" content={article ? 'article' : 'website'} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:creator" content={twitterUsername} />
      <meta name="twitter:title" content={seo.title} />
      <meta name="twitter:description" content={seo.description} />
      <meta name="twitter:image" content={seo.image} />

      {article && (
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: seo.title,
            description: seo.description,
            datePublished,
            mainEntityOfPage: seo.url,
            image: seo.image,
            author: { '@type': 'Person', name: 'Kartikey Bhardwaj', url: siteUrl },
          })}
        </script>
      )}

      {pathname.startsWith('/404') && <meta name="robots" content="noindex" />}

      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Kartikey Bhardwaj',
          url: siteUrl,
        })}
      </script>

      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: 'Kartikey Bhardwaj',
          url: siteUrl,
          image: `${siteUrl}${defaultImage}`,
          jobTitle: 'Software Development Engineer (SDE-1)',
          worksFor: { '@type': 'Organization', name: 'Amazon' },
          address: { '@type': 'PostalAddress', addressLocality: 'Bangalore', addressCountry: 'IN' },
          knowsAbout: [
            'Python',
            'FastAPI',
            'Java',
            'Spring Boot',
            'Node.js',
            'AWS',
            'Microservices',
            'LLM applications',
            'RAG',
          ],
          description: defaultDescription,
          sameAs: [
            'https://www.linkedin.com/in/kartikey-b-7b946218a/',
            'https://github.com/Kartikey353',
            'https://leetcode.com/u/kartikey_20bhardwaj/',
          ],
        })}
      </script>

      <meta name="google-site-verification" content="_eg8EwOAQUUxmFZ5z3B2CpC-29gcHTiv-L0eziIa3OI" />
    </Helmet>
  );
};

export default Head;

Head.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  image: PropTypes.string,
  article: PropTypes.bool,
  datePublished: PropTypes.string,
};

Head.defaultProps = {
  title: null,
  description: null,
  image: null,
  article: false,
  datePublished: undefined,
};
