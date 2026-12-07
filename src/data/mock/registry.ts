/*
  Mock MCA company registry for the founder registration flow. There is no backend: lookups resolve after a short
  delay from this table, so every state can be shown.

    U80100KA2021PTC154319   the portal's own company (Samparkisu): found, two directors
    U00000KA2020PTC000001   a fictional company: the registry is unreachable on the first try, found on "Try again";
                            its long industry text shows how the confirm step handles long MCA values
    any other valid CIN     not found
    a malformed CIN         rejected before lookup

  Director names are public on the MCA register, so they show in full. The contact details a code goes to are not,
  so they stay masked. The names and contacts here are placeholders for the prototype, not real records.
*/

export interface MockDirector {
  id: string;
  /** As filed with MCA (upper case). */
  name: string;
  dinLast4: string;
  since: string;
  /** Where the code is sent, masked. */
  email: string;
  phone: string;
}

export interface MockCompany {
  cin: string;
  /** Legal name as filed with MCA (upper case). */
  name: string;
  status: "Active";
  /** DD/MM/YYYY, as MCA shows it. */
  incorporated: string;
  state: string;
  address: string;
  industry: string;
  paidUpCapital: string;
  directors: MockDirector[];
}

export const DEMO_CIN = "U80100KA2021PTC154319";
export const FLAKY_CIN = "U00000KA2020PTC000001";

const COMPANIES: Record<string, MockCompany> = {
  [DEMO_CIN]: {
    cin: DEMO_CIN,
    name: "SAMPARKISU PRIVATE LIMITED",
    status: "Active",
    incorporated: "11/12/2021",
    state: "Karnataka",
    address: "6th Main Road, JCSTM Block, Kuvempu Nagar, J T Extension, Karnataka",
    industry: "80100 · Education",
    paidUpCapital: "₹1,00,000",
    directors: [
      { id: "d1", name: "ADITIYA KASHYAP", dinLast4: "4821", since: "Dec 2021", email: "a***@gmail.com", phone: "+91 ••••• ••318" },
      { id: "d2", name: "RAGHAV SHETTY", dinLast4: "7730", since: "Dec 2021", email: "r***@samparkisu.in", phone: "+91 ••••• ••904" },
    ],
  },
  [FLAKY_CIN]: {
    cin: FLAKY_CIN,
    name: "SAMPLE CO A PRIVATE LIMITED",
    status: "Active",
    incorporated: "03/02/2020",
    state: "Karnataka",
    address: "Outer Ring Road, Marathahalli, Karnataka",
    industry:
      "62099 · Other information technology and computer service activities not elsewhere classified, including disaster recovery, installation of personal computers and software, and other IT services provided on a fee or contract basis",
    paidUpCapital: "₹5,00,000",
    directors: [
      { id: "s1", name: "SAM PEREIRA", dinLast4: "1029", since: "Feb 2020", email: "s***@sample.co", phone: "+91 ••••• ••211" },
      { id: "s2", name: "JO RAO", dinLast4: "5512", since: "Feb 2020", email: "j***@sample.co", phone: "+91 ••••• ••780" },
      { id: "s3", name: "IRA MENON", dinLast4: "8843", since: "Jun 2023", email: "i***@sample.co", phone: "+91 ••••• ••356" },
    ],
  },
};

/** L or U, 5-digit industry code, 2-letter state, 4-digit year, 3-letter ownership type, 6-digit number. */
export const CIN_PATTERN = /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;

export type LookupResult =
  | { ok: true; company: MockCompany }
  | { ok: false; reason: "not-found" | "unreachable" };

let flakyAttempts = 0;

export async function lookupCompany(cin: string, signal?: AbortSignal): Promise<LookupResult> {
  await wait(1100, signal);
  if (cin === FLAKY_CIN && flakyAttempts++ === 0) return { ok: false, reason: "unreachable" };
  const company = COMPANIES[cin];
  return company ? { ok: true, company } : { ok: false, reason: "not-found" };
}

/** Any 6 digits verify, except 000000, which shows the wrong-code state. */
export async function verifyCode(code: string, signal?: AbortSignal): Promise<boolean> {
  await wait(900, signal);
  return code !== "000000";
}

/** Sends a sign-in code. "registered@sample.co" already has an account, so its code signs in; anything else is new. */
export async function sendEmailCode(email: string, signal?: AbortSignal): Promise<{ existing: boolean }> {
  await wait(800, signal);
  return { existing: email.trim().toLowerCase() === "registered@sample.co" };
}

export function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(id);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}
