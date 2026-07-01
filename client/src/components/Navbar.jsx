export default function Navbar() {
  return (
    <div style={styles.nav}>
      <h3>Task App</h3>
      <div>👤 Profile</div>
    </div>
  );
}

const styles = {
  nav: {
    height: 60,
    background: "#111827",
    color: "white",
    display: "flex",
    justifyContent: "space-between",
    padding: "0 20px",
    alignItems: "center",
  },
};