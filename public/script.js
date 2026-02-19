(() => {
  window.zr ??= {};

  const BASE_URL = "https://home.igorbraga.com/r/dev";

  const VALID_PARAMS = new Set([
    // UTM Parameters
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "utm_id",
    // Facebook
    "fbclid",
    "tintim_fbid",
    // Google Ads
    "gclid",
    "wbraid",
    "gbraid",
    "gad_source",
    // Campaign & Group IDs
    "campaignid",
    "adsetid",
    "adset",
    "adid",
    "adgroupid",
    "targetid",
    "adcampaign",
    "groupid",
    // HubSpot
    "__hsfp",
    "__hssc",
    "__hstc",
    "__s",
    "_hsenc",
    "hsCtaTracking",
    // Other Tracking Services
    "_openstat",
    "dclid",
    "mc_eid",
    "mkt_tok",
    "ml_subscriber",
    "ml_subscriber_hash",
    "msclkid",
    "oly_anon_id",
    "oly_enc_id",
    "rb_clickid",
    "s_cid",
    "vero_conv",
    "vero_id",
    "wickedid",
    "yclid",
    // Generic
    "src",
  ]);

  const saveParams = () => {
    const queryParams = new URLSearchParams(window.location.search);

    const threeMonthsInSeconds = 60 * 60 * 24 * 90;

    const cookieAttributes = `path=/; max-age=${threeMonthsInSeconds}; SameSite=Lax; Secure`;

    for (const [name, value] of queryParams) {
      if (VALID_PARAMS.has(name)) {
        document.cookie = `zr_${name}=${encodeURIComponent(
          value
        )}; ${cookieAttributes}`;
      }
    }

    if (document.referrer) {
      try {
        const referrerUrl = new URL(document.referrer);
        const currentHostname = window.location.hostname;

        const cleanReferrer = referrerUrl.hostname.replace(/^www\./, "");
        const cleanCurrent = currentHostname.replace(/^www\./, "");

        if (cleanReferrer !== cleanCurrent) {
          document.cookie = `zr_source=${encodeURIComponent(
            referrerUrl.hostname
          )}; ${cookieAttributes}`;
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        console.warn("Could not parse referrer:", document.referrer);
      }
    }
  };

  const getInheritanceUrl = (href) => {
    const url = new URL(href);

    document.cookie
      .split("; ")
      .map((c) => c.split("="))
      .filter(([key]) => key?.startsWith("zr_"))
      .forEach(([key, value]) => {
        if (!url.searchParams.has(key)) {
          const queryKey = key.replace("zr_", "");
          const queryValue = decodeURIComponent(value);
          url.searchParams.append(queryKey, queryValue);
        }
      });

    return url;
  };

  const addParamsToLinksOnEvent = () => {
    const links = document.querySelectorAll(`a[href*="${BASE_URL}"]`);

    for (const link of links) {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        const latestUrl = getInheritanceUrl(link.href);

        window.location.href = latestUrl.toString();
      });
    }
  };

  window.zr.saveParams = saveParams;
  window.zr.addParamsToLinksOnEvent = addParamsToLinksOnEvent;

  window.zr.init = () => {
    saveParams();
    addParamsToLinksOnEvent();
  };

  window.zr.init();
})();
