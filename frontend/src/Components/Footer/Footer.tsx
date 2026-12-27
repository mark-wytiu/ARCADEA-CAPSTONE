import "./Footer.scss"

function Footer() {
    return (
        <footer className="footer">
            <div className="footer-inner">
                <span>&copy; {new Date().getFullYear()} Arcadea</span>
                <a
                    className="footer-link"
                    href="https://github.com/mark-wytiu/arcadea-capstone"
                    target="_blank"
                    rel="noreferrer"
                >
                    Source on GitHub
                </a>
            </div>
        </footer>
    )
}

export default Footer;
