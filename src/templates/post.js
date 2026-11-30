import React from 'react';
import { graphql, Link } from 'gatsby';
import kebabCase from 'lodash/kebabCase';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet';
import styled from 'styled-components';
import { Layout } from '@components';

const StyledPostContainer = styled.main`
  max-width: 1000px;
`;
const StyledPostHeader = styled.header`
  margin-bottom: 50px;
  .tag {
    margin-right: 10px;
  }
`;
const StyledPostContent = styled.div`
  max-width: 760px;
  margin-bottom: 100px;
  font-size: var(--fz-lg);

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    margin: 2em 0 0.6em;
    line-height: 1.25;
  }

  h2 {
    margin-top: 2.2em;
    padding-top: 1.2em;
    border-top: 1px solid var(--lightest-navy);
    font-size: clamp(24px, 4vw, 30px);
    color: var(--lightest-slate);
  }

  h2:first-child,
  em:first-child + h2 {
    border-top: 0;
    padding-top: 0;
  }

  h3 {
    font-size: var(--fz-xxl);
    color: var(--green);
  }

  p {
    margin: 1em 0;
    line-height: 1.7;
    color: var(--light-slate);
  }

  ul,
  ol {
    margin: 1em 0;
    padding-left: 1.4em;
    color: var(--light-slate);
    line-height: 1.7;

    li {
      margin: 0.4em 0;
      padding-left: 0.2em;
    }
  }

  strong {
    color: var(--lightest-slate);
  }

  .gatsby-highlight {
    margin: 1.2em 0 1.6em;
    font-size: var(--fz-sm);
  }

  blockquote {
    margin: 1.5em 0;
    padding: 0.2em 1.2em;
    border-left: 3px solid var(--green);
    background: var(--green-tint);
    border-radius: 0 var(--border-radius) var(--border-radius) 0;
  }

  table {
    display: block;
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    margin: 1.8em 0;
    border-collapse: collapse;
    font-size: var(--fz-md);
    border: 1px solid var(--lightest-navy);
    border-radius: var(--border-radius);
  }

  th,
  td {
    padding: 12px 16px;
    text-align: left;
    vertical-align: top;
    line-height: 1.5;
    border-bottom: 1px solid var(--lightest-navy);
    color: var(--light-slate);
  }

  th {
    background: var(--light-navy);
    color: var(--lightest-slate);
    font-weight: 600;
    white-space: nowrap;
  }

  tbody tr:nth-child(even) td {
    background: var(--green-tint);
  }

  tbody tr:last-child td {
    border-bottom: 0;
  }

  td:first-child {
    font-weight: 600;
    color: var(--lightest-slate);
  }

  a {
    ${({ theme }) => theme.mixins.inlineLink};
  }

  code {
    background-color: var(--lightest-navy);
    color: var(--lightest-slate);
    border-radius: var(--border-radius);
    font-size: var(--fz-sm);
    padding: 0.2em 0.4em;
  }

  pre code {
    background-color: transparent;
    padding: 0;
  }
`;

const PostTemplate = ({ data, location }) => {
  const { frontmatter, html } = data.markdownRemark;
  const { title, description, date, tags } = frontmatter;

  return (
    <Layout
      location={location}
      title={title}
      description={description}
      article
      datePublished={new Date(date).toISOString()}>
      <Helmet title={title} />

      <StyledPostContainer>
        <span className="breadcrumb">
          <span className="arrow">&larr;</span>
          <Link to="/blog">All posts</Link>
        </span>

        <StyledPostHeader>
          <h1 className="medium-heading">{title}</h1>
          <p className="subtitle">
            <time>
              {new Date(date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
            <span>&nbsp;&mdash;&nbsp;</span>
            {tags &&
              tags.length > 0 &&
              tags.map((tag, i) => (
                <Link key={i} to={`/blog/tags/${kebabCase(tag)}/`} className="tag">
                  #{tag}
                </Link>
              ))}
          </p>
        </StyledPostHeader>

        <StyledPostContent dangerouslySetInnerHTML={{ __html: html }} />
      </StyledPostContainer>
    </Layout>
  );
};

export default PostTemplate;

PostTemplate.propTypes = {
  data: PropTypes.object,
  location: PropTypes.object,
};

export const pageQuery = graphql`
  query($path: String!) {
    markdownRemark(frontmatter: { slug: { eq: $path } }) {
      html
      frontmatter {
        title
        description
        date
        slug
        tags
      }
    }
  }
`;
