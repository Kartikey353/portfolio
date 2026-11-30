import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import styled, { ThemeProvider } from 'styled-components';
import { Head, Loader, Nav, Social, Email, Footer } from '@components';
import { GlobalStyle, theme } from '@styles';

const StyledContent = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

const Layout = ({ children, location, title, description, article, datePublished }) => {
  const isHome = location.pathname === '/';
  const [isLoading, setIsLoading] = useState(isHome);

  // Sets target="_blank" rel="noopener noreferrer" on external links
  const handleExternalLinks = () => {
    const allLinks = Array.from(document.querySelectorAll('a'));
    if (allLinks.length > 0) {
      allLinks.forEach(link => {
        if (link.host !== window.location.host) {
          link.setAttribute('rel', 'noopener noreferrer');
          link.setAttribute('target', '_blank');
        }
      });
    }
  };

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (location.hash) {
      const id = location.hash.substring(1); // location.hash without the '#'
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView();
          el.focus();
        }
      }, 0);
    }

    handleExternalLinks();
  }, [isLoading]);

  return (
    <>
      <Head
        title={isHome ? 'Kartikey Bhardwaj | Backend & AI Software Engineer (SDE)' : title}
        description={description}
        article={article}
        datePublished={datePublished}
      />

      <div id="root">
        <ThemeProvider theme={theme}>
          <GlobalStyle />

          <a className="skip-to-content" href="#content">
            Skip to Content
          </a>

          {isLoading && isHome ? (
            <>
              <Loader finishLoading={() => setIsLoading(false)} />
              {/* Crawlable summary: the loader hides page content from non-JS crawlers (AI bots) */}
              <div
                style={{
                  position: 'absolute',
                  width: 1,
                  height: 1,
                  overflow: 'hidden',
                  clip: 'rect(0 0 0 0)',
                  whiteSpace: 'nowrap',
                }}>
                <h1>Kartikey Bhardwaj – Software Development Engineer (SDE-1)</h1>
                <p>
                  Kartikey Bhardwaj is a backend-focused Software Development Engineer at Amazon
                  with 3+ years of experience building scalable systems and customer-facing AI/LLM
                  solutions with Python, FastAPI, Java, Spring Boot, Node.js and AWS. Based in
                  Bangalore, India, and open to SDE-2 and Forward Deployed Engineer roles.
                </p>
              </div>
            </>
          ) : (
            <StyledContent>
              <Nav isHome={isHome} />
              <Social isHome={isHome} />
              <Email isHome={isHome} />

              <div id="content">
                {children}
                <Footer />
              </div>
            </StyledContent>
          )}
        </ThemeProvider>
      </div>
    </>
  );
};

Layout.propTypes = {
  children: PropTypes.node.isRequired,
  location: PropTypes.object.isRequired,
  title: PropTypes.string,
  description: PropTypes.string,
  article: PropTypes.bool,
  datePublished: PropTypes.string,
};

Layout.defaultProps = {
  title: undefined,
  description: undefined,
  article: false,
  datePublished: undefined,
};

export default Layout;
