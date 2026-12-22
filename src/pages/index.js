export async function getServerSideProps({ req }) {
  const loggedIn = /(?:^|;\s*)auth_session=/.test(req.headers.cookie || "");
  return {
    redirect: {
      destination: loggedIn ? "/dashboard" : "/login",
      permanent: false,
    },
  };
}

export default function Home() {
  return null;
}
