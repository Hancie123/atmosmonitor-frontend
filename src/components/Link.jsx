import { Link as RouterLink } from 'react-router';

/**
 * Client-side link that accepts `href` (like a plain anchor) and navigates
 * without a full page load.
 */
export default function Link({ href, ...props }) {
    return <RouterLink to={href} {...props} />;
}
