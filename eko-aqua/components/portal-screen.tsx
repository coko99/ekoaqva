import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser, publicUser } from "@/lib/auth";
import { shopItems } from "@/lib/catalog";
import { ui } from "@/lib/i18n";
import { formatMoney, pagePath, t } from "@/lib/paths";
import { netPrice } from "@/lib/pricing";
import { listInquiries, listOrders, listUsers } from "@/lib/store";
import type { Locale } from "@/lib/types";
import {
  B2bOrderForm,
  LoginForm,
  LogoutButton,
  RegisterForm,
  UserStatusButton,
} from "@/components/access-forms";

function Shell({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg leading-8 text-ink/80">{text}</p>
      <div className="mt-8">{children}</div>
    </div>
  );
}

export async function LoginScreen({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const user = await currentUser();
  return (
    <Shell title={copy.signInTitle} text={copy.signInText}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,28rem)_1fr]">
        <LoginForm locale={locale} />
        <div className="glass rounded-3xl p-6">
            {user?.role === "b2b" ? (
            <p>
              {copy.signedInAs} {user.name}.{" "}
              <Link className="font-semibold text-water" href={pagePath(locale, "portal")}>
                {copy.portal}
              </Link>
            </p>
          ) : user ? (
            <p>{copy.signedInAs} {user.name}.</p>
          ) : (
            <>
              <h2 className="text-xl font-semibold">{copy.noAccount}</h2>
              <p className="mt-2 text-sm leading-6 text-ink/75">{copy.registerText}</p>
              <Link className="mt-4 inline-block font-semibold text-water" href={`${pagePath(locale, "portal")}#pristup`}>
                {copy.requestAccess}
              </Link>
            </>
          )}
        </div>
      </div>
    </Shell>
  );
}

export async function PortalScreen({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const user = await currentUser();
  if (!user || user.role !== "b2b") {
    return (
      <Shell title={copy.portalTitle} text={copy.portalText}>
        <div className="grid gap-8">
          <LoginForm locale={locale} />
          <div id="pristup">
            <h2 className="text-2xl font-semibold">{copy.registerTitle}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/75">{copy.registerText}</p>
            <div className="mt-4">
              <RegisterForm locale={locale} />
            </div>
          </div>
        </div>
      </Shell>
    );
  }
  const profile = publicUser(user);
  const rows = shopItems
    .filter((item) => item.buyable && item.price != null)
    .map((item) => ({
      sku: item.sku,
      name: t(item.name, locale),
      image: item.image,
      retail: item.price as number,
      net: netPrice(item.price as number, profile.discountPercent),
    }));
  const history = listOrders().filter((order) => order.userId === profile.id);

  return (
    <Shell title={copy.portalTitle} text={copy.portalText}>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="glass rounded-3xl px-5 py-4">
          <p className="text-sm text-water">{profile.company}</p>
          <p className="mt-1 text-lg font-semibold">{profile.name}</p>
          <p className="text-sm text-ink/70">
            PIB {profile.pib} · {copy.discount} {profile.discountPercent}%
          </p>
        </div>
        <LogoutButton locale={locale} />
      </div>
      <B2bOrderForm locale={locale} rows={rows} />
      <section className="mt-8">
        <h2 className="text-2xl font-semibold">{copy.history}</h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-ink/70">{copy.noHistory}</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {history.map((order) => (
              <li key={order.id} className="glass rounded-2xl px-4 py-3 text-sm">
                <p className="font-semibold">
                  {order.id} · {formatMoney(order.goodsTotal)}
                </p>
                <p className="text-ink/70">{new Date(order.createdAt).toLocaleString(locale === "en" ? "en-GB" : "sr-RS")}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Shell>
  );
}

const statusLabel = {
  active: "active",
  pending: "pending",
  suspended: "suspended",
} as const;

export async function AdminGate({ locale }: { locale: Locale }) {
  const user = await currentUser();
  if (user?.role === "admin") redirect(pagePath(locale, "admin"));
  if (user?.role === "b2b") redirect(pagePath(locale, "portal"));
  const sr = locale === "sr";
  return (
    <Shell
      title={sr ? "Administracija" : "Administration"}
      text={
        sr
          ? "Ovaj ulaz nije u meniju sajta. Vlasnik ga šalje glavnom administratoru."
          : "This entrance is not in the site menu. The owner sends it to the main administrator."
      }
    >
      <div className="max-w-md">
        <LoginForm locale={locale} audience="admin" />
      </div>
    </Shell>
  );
}

export async function AdminScreen({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const user = await currentUser();
  if (!user || user.role !== "admin") {
    return (
      <Shell title={copy.adminTitle} text={copy.signInText}>
        <LoginForm locale={locale} />
      </Shell>
    );
  }
  const orders = listOrders();
  const inquiries = listInquiries();
  const users = listUsers().filter((item) => item.role === "b2b");
  const label = {
    active: copy.active,
    pending: copy.pending,
    suspended: copy.suspended,
    invited: locale === "en" ? "Invited" : "Pozvan",
  };

  return (
    <Shell title={copy.adminTitle} text={`${copy.signedInAs} ${user.name}.`}>
      <div className="mb-6">
        <LogoutButton locale={locale} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          [copy.orders, orders.length],
          [copy.inquiries, inquiries.length],
          [copy.accounts, users.length],
        ].map(([name, count]) => (
          <div key={String(name)} className="glass rounded-3xl p-5">
            <p className="text-sm text-water">{name}</p>
            <p className="mt-2 text-3xl font-semibold">{count}</p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">{copy.accounts}</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="text-water">
              <tr>
                <th className="py-2 pr-3 font-medium">{copy.company}</th>
                <th className="py-2 pr-3 font-medium">{copy.email}</th>
                <th className="py-2 pr-3 font-medium">{copy.status}</th>
                <th className="py-2 font-medium">{copy.discount}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((account) => (
                <tr key={account.id} className="border-t border-white/10">
                  <td className="py-3 pr-3">
                    <p className="font-medium">{account.company}</p>
                    <p className="text-ink/70">{account.name} · PIB {account.pib}</p>
                  </td>
                  <td className="py-3 pr-3">{account.email}</td>
                  <td className="py-3 pr-3">{label[account.status]}</td>
                  <td className="py-3">
                    <p>{account.discountPercent}%</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {account.status !== "active" ? (
                        <UserStatusButton id={account.id} status="active" label={copy.approve} />
                      ) : null}
                      {account.status !== "suspended" ? (
                        <UserStatusButton id={account.id} status="suspended" label={copy.suspend} />
                      ) : null}
                      {account.status !== "pending" ? (
                        <UserStatusButton id={account.id} status={statusLabel.pending} label={copy.hold} />
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">{copy.orders}</h2>
        <ul className="mt-4 space-y-3">
          {orders.slice(0, 12).map((order) => (
            <li key={order.id} className="glass rounded-2xl px-4 py-3 text-sm">
              <p className="font-semibold">
                {order.id} · {order.channel === "b2b" ? "B2B" : "B2C"} · {formatMoney(order.goodsTotal)}
              </p>
              <p className="text-ink/75">
                {order.customer.company || order.customer.name} · {order.customer.email}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">{copy.inquiries}</h2>
        <ul className="mt-4 space-y-3">
          {inquiries.slice(0, 12).map((inquiry) => (
            <li key={inquiry.id} className="glass rounded-2xl px-4 py-3 text-sm">
              <p className="font-semibold">
                {inquiry.company} · {inquiry.product || "—"}
              </p>
              <p className="text-ink/75">
                {inquiry.name} · {inquiry.email}
              </p>
              <p className="mt-1 text-ink/80">{inquiry.message}</p>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  );
}
