export function SignOutButton() {
  return (
    <form action="/logout" method="post">
      <button
        type="submit"
        className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-black/5"
      >
        Sign out
      </button>
    </form>
  );
}
