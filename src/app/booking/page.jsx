
"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCalendar,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiMail,
  FiMinus,
  FiPhone,
  FiPlus,
  FiShoppingBag,
  FiUser,
  FiX,
} from "react-icons/fi";

const FITNESS_GROUPS = [
  { title: "Gym", names: ["gym"] },
  { title: "Swimming Pool", names: ["swimming pool", "pool"] },
  {
    title: "Gym + Swimming Pool",
    names: ["gym + pool", "gym + swimming pool", "gym and pool"],
  },
];

const COMBO_NAMES = FITNESS_GROUPS[2].names;

const FACILITY_UI = [
  {
    key: "gym",
    names: ["Gym"],
    title: "Gym",
    label: "FITNESS",
    image:
      "https://pub-5dfa651d68b64572be902bcfec67bb62.r2.dev/Checkpoint-Pictures-Optimized/gym%20%26%20steam%20Bath/2.webp",
  },
  {
    key: "pool",
    names: ["Swimming Pool", "Pool"],
    title: "Swimming Pool",
    label: "SWIMMING",
    image:
      "https://pub-5dfa651d68b64572be902bcfec67bb62.r2.dev/Checkpoint-Pictures-Optimized/swimming-pool/1.webp",
  },
  {
    key: "steam",
    names: ["Steam Bath"],
    title: "Steam Bath",
    label: "PRIVATE SESSION",
    image:
      "https://pub-5dfa651d68b64572be902bcfec67bb62.r2.dev/Checkpoint-Pictures-Optimized/gym%20%26%20steam%20Bath/5.webp",
  },
  {
    key: "playground",
    names: ["Playground"],
    title: "Playground",
    label: "SPORTS",
    image:
      "https://pub-5dfa651d68b64572be902bcfec67bb62.r2.dev/Checkpoint-Pictures-Optimized/playground/1.webp",
  },
  {
    key: "movie",
    names: ["Private Movie", "Private Cinema"],
    title: "Private Cinema",
    label: "PRIVATE VIEWING",
    image:
      "https://pub-5dfa651d68b64572be902bcfec67bb62.r2.dev/Checkpoint-Pictures-Optimized/Movie-Theater/1.webp",
  },
];

const OPEN_TIME = "11:00";
const CLOSE_TIME = "23:00";
const DHAKA_TIME_ZONE = "Asia/Dhaka";

function formatPrice(value) {
  const number = Number(value);

  return Number.isFinite(number)
    ? `৳${number.toLocaleString("en-BD")}`
    : "৳0";
}

function normalizeId(value) {
  return value?._id?.toString?.() || value?.id?.toString?.() || "";
}

function normalizeName(value) {
  return value?.trim?.().toLowerCase() || "";
}

function isMembershipService(service) {
  return (
    service?.type === "membership" ||
    service?.pricingType === "monthly"
  );
}

function isMovieService(service) {
  return (
    service?.type === "private_movie" ||
    service?.pricingType === "per_ticket"
  );
}

function serviceUnit(service) {
  if (service?.pricingType === "per_ticket") return "ticket";
  if (service?.pricingType === "per_booking") return "booking";

  if (
    service?.pricingType === "monthly" ||
    service?.type === "membership"
  ) {
    return "month";
  }

  return "person";
}

function getFitnessGroupName(facilityName) {
  const name = normalizeName(facilityName);

  return (
    FITNESS_GROUPS.find((group) => group.names.includes(name))?.title ||
    null
  );
}

function isUntimedDayPass(service) {
  if (!service || isMembershipService(service)) return false;

  const serviceName = normalizeName(service.name);

  return (
    serviceName.includes("day pass") &&
    Boolean(getFitnessGroupName(service.facilityName))
  );
}

function serviceDuration(service) {
  if (isMembershipService(service) || isUntimedDayPass(service)) {
    return null;
  }

  if (isMovieService(service)) return 180;

  const duration = Number(service?.durationMinutes);

  return Number.isFinite(duration) && duration > 0
    ? duration
    : null;
}

function isFacilityMatch(facility, names) {
  const name = normalizeName(facility?.name);
  const slug = normalizeName(facility?.slug);

  return names.some((item) => {
    const normalized = normalizeName(item);
    return name === normalized || slug === normalized;
  });
}

function formatDateValue(year, month, day) {
  return [
    year,
    String(month + 1).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

function parseDateValue(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const [year, month, day] = value.split("-").map(Number);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month: month - 1, day };
}

function isSameDate(value, year, month, day) {
  const parsed = parseDateValue(value);

  return Boolean(
    parsed &&
      parsed.year === year &&
      parsed.month === month &&
      parsed.day === day
  );
}

function getDhakaDateTime() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: DHAKA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    minutes: Number(values.hour) * 60 + Number(values.minute),
  };
}

function getCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const previousMonthDays = new Date(year, month, 0).getDate();
  const days = [];

  for (let index = firstDay - 1; index >= 0; index--) {
    days.push({
      day: previousMonthDays - index,
      monthOffset: -1,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    days.push({ day, monthOffset: 0 });
  }

  let nextDay = 1;

  while (days.length < 42) {
    days.push({ day: nextDay++, monthOffset: 1 });
  }

  return days;
}

function timeToMinutes(value) {
  if (!value || !/^\d{2}:\d{2}$/.test(value)) return null;

  const [hours, minutes] = value.split(":").map(Number);

  if (hours > 23 || minutes > 59) return null;

  return hours * 60 + minutes;
}

function getServicePriceDetails(service, startTime) {
  const originalPrice = Number(service?.price || 0);
  const discount = service?.offPeakDiscount;

  const startMinutes = timeToMinutes(startTime);
  const discountStart = timeToMinutes(discount?.startTime);
  const discountEnd = timeToMinutes(discount?.endTime);

  const isPlayground =
    normalizeName(service?.facilityName) === "playground";

  const percentage = Number(discount?.percentage);

  const validPercentage =
    Number.isFinite(percentage) &&
    percentage > 0 &&
    percentage <= 100;

  const eligible =
    isPlayground &&
    discount?.applies === true &&
    validPercentage &&
    Number.isFinite(originalPrice) &&
    originalPrice >= 0 &&
    startMinutes !== null &&
    discountStart !== null &&
    discountEnd !== null &&
    startMinutes >= discountStart &&
    startMinutes < discountEnd;

  const discountAmount = eligible
    ? Math.round((originalPrice * percentage) / 100)
    : 0;

  return {
    originalPrice,
    discountPercentage: eligible ? percentage : 0,
    discountAmount,
    finalPrice: originalPrice - discountAmount,
    discounted: discountAmount > 0,
  };
}

function formatDisplayTime(value) {
  if (!value) return "";

  const minutes = timeToMinutes(value);

  if (minutes === null) return value;

  const hours24 = Math.floor(minutes / 60);
  const suffix = hours24 >= 12 ? "PM" : "AM";

  return `${hours24 % 12 || 12}:${String(minutes % 60).padStart(
    2,
    "0"
  )} ${suffix}`;
}

function formatSlotDisplay(slot) {
  return slot ? formatDisplayTime(slot.startTime) : "";
}

function getMinimumQuantity(service) {
  const value = Number(service?.minimumQuantity);

  return Number.isInteger(value) && value > 0 ? value : 1;
}

function getMaximumQuantity(service, { ignoreCapacity = false } = {}) {
  const value = Number(service?.maximumQuantity);

  if (Number.isInteger(value) && value > 0) return value;

  if (ignoreCapacity) return null;

  const capacity = Number(service?.capacity);

  return Number.isInteger(capacity) &&
    capacity > 0 &&
    service?.pricingType !== "per_booking"
    ? capacity
    : null;
}

function hasMinimumQuantityRemaining(slot, service) {
  const remaining = Number(slot?.remaining);
  const minimum = getMinimumQuantity(service);

  return Number.isFinite(remaining) && remaining >= minimum;
}

function isSlotUnavailable(slot, service) {
  return (
    !slot ||
    slot.available === false ||
    slot.status === "full" ||
    !hasMinimumQuantityRemaining(slot, service)
  );
}

export default function BookingPage() {
  const [selectedFacility, setSelectedFacility] = useState("gym");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [movieName, setMovieName] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [fieldErrors, setFieldErrors] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [cart, setCart] = useState([]);
  const [apiFacilities, setApiFacilities] = useState([]);
  const [availabilitySlots, setAvailabilitySlots] = useState([]);

  const [loadingFacilities, setLoadingFacilities] = useState(true);
  const [loadingAvailability, setLoadingAvailability] = useState(false);

  const [facilityError, setFacilityError] = useState("");
  const [availabilityError, setAvailabilityError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const { date } = getDhakaDateTime();
    return Number(date.slice(5, 7)) - 1;
  });

  const [calendarYear, setCalendarYear] = useState(() => {
    const { date } = getDhakaDateTime();
    return Number(date.slice(0, 4));
  });

  const [clockTick, setClockTick] = useState(0);

  const serviceRef = useRef(null);
  const dateRef = useRef(null);
  const timeRef = useRef(null);
  const quantityRef = useRef(null);
  const membershipRulesRef = useRef(null);
  const customerDetailsRef = useRef(null);

  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const phoneInputRef = useRef(null);

  /* LOAD FACILITIES */

  useEffect(() => {
    const controller = new AbortController();

    async function loadFacilities() {
      try {
        setLoadingFacilities(true);
        setFacilityError("");

        const response = await fetch("/api/facilites", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok || !data?.success) {
          throw new Error(
            data?.error ||
              data?.message ||
              "Failed to load facilities."
          );
        }

        if (controller.signal.aborted) return;

        setApiFacilities(
          Array.isArray(data.facilities) ? data.facilities : []
        );
      } catch (error) {
        if (error.name === "AbortError") return;

        if (!controller.signal.aborted) {
          setFacilityError(
            error?.message || "Failed to load facilities."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingFacilities(false);
        }
      }
    }

    loadFacilities();

    return () => controller.abort();
  }, []);

  /* DHAKA CLOCK */

  useEffect(() => {
    const refreshClock = () => setClockTick((value) => value + 1);

    refreshClock();

    const intervalId = window.setInterval(refreshClock, 30000);

    document.addEventListener("visibilitychange", refreshClock);
    window.addEventListener("focus", refreshClock);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", refreshClock);
      window.removeEventListener("focus", refreshClock);
    };
  }, []);

  const dhakaNow = useMemo(
    () => getDhakaDateTime(),
    [clockTick]
  );

  const currentDhakaYear = Number(dhakaNow.date.slice(0, 4));
  const currentDhakaMonth = Number(dhakaNow.date.slice(5, 7)) - 1;

  const isPreviousMonthDisabled =
    calendarYear < currentDhakaYear ||
    (calendarYear === currentDhakaYear &&
      calendarMonth <= currentDhakaMonth);

  /* CURRENT SERVICES */

  const currentServices = useMemo(() => {
    const uiFacility = FACILITY_UI.find(
      (item) => item.key === selectedFacility
    );

    if (!uiFacility) return [];

    const includeCombo =
      selectedFacility === "gym" ||
      selectedFacility === "pool";

    const facilities = apiFacilities.filter((facility) => {
      if (isFacilityMatch(facility, uiFacility.names)) {
        return true;
      }

      return includeCombo && isFacilityMatch(facility, COMBO_NAMES);
    });

    const services = facilities.flatMap((facility) =>
      (Array.isArray(facility.services) ? facility.services : [])
        .filter((service) => service.active !== false)
        .map((service) => ({
          ...service,
          id: normalizeId(service),
          facilityId: normalizeId(facility),
          facilityName: facility.name,
          displayUnit: serviceUnit(service),
          displayDuration: serviceDuration({
            ...service,
            facilityName: facility.name,
          }),
          membership: isMembershipService(service),
          movie: isMovieService(service),
        }))
    );

    return services.filter((service) => service.id);
  }, [apiFacilities, selectedFacility]);

  const fitnessServiceGroups = useMemo(() => {
    if (
      selectedFacility !== "gym" &&
      selectedFacility !== "pool"
    ) {
      return [];
    }

    const allowedGroups =
      selectedFacility === "gym"
        ? ["Gym", "Gym + Swimming Pool"]
        : ["Swimming Pool", "Gym + Swimming Pool"];

    return FITNESS_GROUPS
      .filter((group) => allowedGroups.includes(group.title))
      .map((group) => ({
        ...group,
        services: currentServices
          .filter(
            (service) =>
              getFitnessGroupName(service.facilityName) === group.title
          )
          .sort(
            (a, b) => Number(a.membership) - Number(b.membership)
          ),
      }))
      .filter((group) => group.services.length > 0);
  }, [currentServices, selectedFacility]);

  const groupedFitnessServiceIds = useMemo(
    () =>
      new Set(
        fitnessServiceGroups.flatMap((group) =>
          group.services.map((service) => service.id)
        )
      ),
    [fitnessServiceGroups]
  );

  const ungroupedFitnessServices = useMemo(
    () =>
      selectedFacility === "gym" || selectedFacility === "pool"
        ? currentServices.filter(
            (service) => !groupedFitnessServiceIds.has(service.id)
          )
        : [],
    [currentServices, groupedFitnessServiceIds, selectedFacility]
  );

  const selectedService = useMemo(
    () =>
      currentServices.find(
        (service) => service.id === selectedServiceId
      ) || null,
    [currentServices, selectedServiceId]
  );

  const isMembership = Boolean(selectedService?.membership);
  const isMovie = Boolean(selectedService?.movie);
  const isDayPass = isUntimedDayPass(selectedService);
  const needsTimeSlot = !isMembership && !isDayPass;

  /* PRICE DETAILS */

  const selectedPriceDetails = useMemo(
    () => getServicePriceDetails(selectedService, selectedSlot),
    [selectedService, selectedSlot]
  );

  /* SELECT DEFAULT SERVICE */

  useEffect(() => {
    if (!currentServices.length) {
      setSelectedServiceId("");
      setSelectedDate("");
      setSelectedSlot("");
      setQuantity(1);
      setMovieName("");
      return;
    }

    if (
      !currentServices.some(
        (service) => service.id === selectedServiceId
      )
    ) {
      const firstService = currentServices[0];

      setSelectedServiceId(firstService.id);
      setSelectedDate("");
      setQuantity(getMinimumQuantity(firstService));
      setSelectedSlot("");
      setMovieName("");
    }
  }, [currentServices, selectedServiceId]);

  /* LOAD AVAILABILITY ONLY FOR SLOT-BASED SERVICES */

  useEffect(() => {
    const controller = new AbortController();

    async function loadAvailability() {
      if (
        !selectedDate ||
        !selectedService ||
        isMembershipService(selectedService) ||
        isUntimedDayPass(selectedService)
      ) {
        setAvailabilitySlots([]);
        setAvailabilityError("");
        setLoadingAvailability(false);
        setSelectedSlot("");
        return;
      }

      try {
        setLoadingAvailability(true);
        setAvailabilityError("");
        setAvailabilitySlots([]);
        setSelectedSlot("");

        const params = new URLSearchParams({
          facilityId: selectedService.facilityId,
          serviceId: selectedService.id,
          date: selectedDate,
        });

        const response = await fetch(
          `/api/booking-slots?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (controller.signal.aborted) return;

        if (!response.ok || !data?.success) {
          throw new Error(
            data?.error ||
              data?.message ||
              "Failed to load availability."
          );
        }

        if (controller.signal.aborted) return;

        setAvailabilitySlots(
          Array.isArray(data.slots) ? data.slots : []
        );
      } catch (error) {
        if (
          error.name === "AbortError" ||
          controller.signal.aborted
        ) {
          return;
        }

        setAvailabilityError(
          error?.message || "Failed to load availability."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingAvailability(false);
        }
      }
    }

    loadAvailability();

    return () => controller.abort();
  }, [selectedDate, selectedService]);

  /* AVAILABLE SLOTS */

  const visibleAvailabilitySlots = useMemo(() => {
    if (!selectedDate || selectedDate < dhakaNow.date) return [];

    if (selectedDate > dhakaNow.date) return availabilitySlots;

    return availabilitySlots.filter((slot) => {
      const endMinutes = timeToMinutes(slot.endTime);

      return endMinutes === null || endMinutes > dhakaNow.minutes;
    });
  }, [availabilitySlots, selectedDate, dhakaNow]);

  useEffect(() => {
    if (
      selectedSlot &&
      !visibleAvailabilitySlots.some(
        (slot) => slot.startTime === selectedSlot
      )
    ) {
      setSelectedSlot("");
    }
  }, [selectedSlot, visibleAvailabilitySlots]);

  const minimumQuantity = getMinimumQuantity(selectedService);

  const maximumQuantity = getMaximumQuantity(selectedService, {
    ignoreCapacity: isDayPass,
  });

  const itemTotal = selectedService
    ? selectedPriceDetails.finalPrice * quantity
    : 0;

  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (total, item) => total + Number(item.total || 0),
        0
      ),
    [cart]
  );

  const cartCount = useMemo(
    () =>
      cart.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
      ),
    [cart]
  );

  const selectedSlotIsValid =
    isMembership ||
    isDayPass ||
    visibleAvailabilitySlots.some(
      (slot) =>
        slot.startTime === selectedSlot &&
        !isSlotUnavailable(slot, selectedService)
    );

  const canAdd = Boolean(
    selectedService &&
      selectedDate &&
      customer.name.trim() &&
      customer.email.trim() &&
      customer.phone.trim() &&
      selectedSlotIsValid &&
      (!isMovie || movieName.trim()) &&
      quantity >= minimumQuantity &&
      (maximumQuantity === null || quantity <= maximumQuantity)
  );

  const calendarDays = useMemo(
    () => getCalendarDays(calendarYear, calendarMonth),
    [calendarYear, calendarMonth]
  );

  const calendarMonthName = new Date(
    calendarYear,
    calendarMonth,
    1
  ).toLocaleString("en-US", { month: "long" });

  /* NAVIGATION */

  const scrollToSection = useCallback((ref) => {
    if (!ref?.current) return;

    window.requestAnimationFrame(() => {
      ref.current?.scrollIntoView({
        behavior: window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    });
  }, []);

  function handleAddMore() {
    setCartOpen(false);
    scrollToSection(serviceRef);
  }

  function handleFacilityChange(key) {
    setSelectedFacility(key);
    setSelectedServiceId("");
    setSelectedDate("");
    setSelectedSlot("");
    setMovieName("");
    setQuantity(1);
    setAvailabilitySlots([]);
    setAvailabilityError("");
    setSubmitError("");
    setFieldErrors({ name: "", email: "", phone: "" });

    scrollToSection(serviceRef);
  }

  function handleServiceChange(id) {
    const service = currentServices.find((item) => item.id === id);

    if (!service) return;

    const membership = isMembershipService(service);
    const dayPass = isUntimedDayPass(service);

    setSelectedServiceId(id);
    setSelectedDate("");
    setSelectedSlot("");
    setMovieName("");
    setQuantity(getMinimumQuantity(service));
    setAvailabilitySlots([]);
    setAvailabilityError("");
    setSubmitError("");

    scrollToSection(
      membership || dayPass ? membershipRulesRef : dateRef
    );
  }

  function handleDateChange(value) {
    const parsed = parseDateValue(value);

    if (!parsed || value < getDhakaDateTime().date) return;

    setSelectedDate(value);
    setSelectedSlot("");
    setSubmitError("");

    scrollToSection(
      isMembershipService(selectedService) ||
        isUntimedDayPass(selectedService)
        ? customerDetailsRef
        : timeRef
    );
  }

  function handleCalendarDateClick(day, monthOffset) {
    const targetMonth = new Date(
      calendarYear,
      calendarMonth + monthOffset,
      1
    );

    const year = targetMonth.getFullYear();
    const month = targetMonth.getMonth();
    const value = formatDateValue(year, month, day);

    if (value < getDhakaDateTime().date) return;

    setSelectedDate(value);
    setSelectedSlot("");
    setSubmitError("");

    if (monthOffset !== 0) {
      setCalendarYear(year);
      setCalendarMonth(month);
    }

    scrollToSection(
      isMembershipService(selectedService) ||
        isUntimedDayPass(selectedService)
        ? customerDetailsRef
        : timeRef
    );
  }

  function goToPreviousMonth() {
    if (isPreviousMonthDisabled) return;

    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((year) => year - 1);
    } else {
      setCalendarMonth((month) => month - 1);
    }
  }

  function goToNextMonth() {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((year) => year + 1);
    } else {
      setCalendarMonth((month) => month + 1);
    }
  }

  function goToCurrentMonth() {
    const { date } = getDhakaDateTime();

    setCalendarYear(Number(date.slice(0, 4)));
    setCalendarMonth(Number(date.slice(5, 7)) - 1);
  }

  function handleSlotChange(slot) {
    const isVisible = visibleAvailabilitySlots.some(
      (item) =>
        item.startTime === slot?.startTime &&
        item.endTime === slot?.endTime
    );

    if (!isVisible || isSlotUnavailable(slot, selectedService)) {
      return;
    }

    setSelectedSlot(slot.startTime || "");
    setSubmitError("");

    scrollToSection(customerDetailsRef);
  }

  function increaseQuantity() {
    if (!selectedService) return;

    setQuantity((current) => {
      const next = current + 1;

      return maximumQuantity !== null
        ? Math.min(next, maximumQuantity)
        : next;
    });
  }

  function decreaseQuantity() {
    setQuantity((current) =>
      Math.max(current - 1, minimumQuantity)
    );
  }

  /* CUSTOMER VALIDATION */

  function validateCustomerDetails() {
    const errors = {
      name: "",
      email: "",
      phone: "",
    };

    const name = customer.name.trim();
    const email = customer.email.trim();
    const phone = customer.phone.trim();

    if (!name) {
      errors.name = "Please enter your full name.";
    }

    if (!email) {
      errors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!phone) {
      errors.phone = "Please enter your phone number.";
    }

    setFieldErrors(errors);

    const firstError = Object.keys(errors).find(
      (key) => errors[key]
    );

    if (!firstError) return true;

    const inputRefs = {
      name: nameInputRef,
      email: emailInputRef,
      phone: phoneInputRef,
    };

    setCartOpen(false);

    window.setTimeout(() => {
      const input = inputRefs[firstError]?.current;

      input?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      input?.focus({ preventScroll: true });
    }, 350);

    return false;
  }

  /* ADD TO BOOKING */

  function addToBooking() {
    if (!canAdd) {
      setSubmitError(
        "Please complete all required booking details first."
      );
      return;
    }

    const selectedAvailability = needsTimeSlot
      ? visibleAvailabilitySlots.find(
          (item) =>
            item.startTime === selectedSlot &&
            !isSlotUnavailable(item, selectedService)
        )
      : null;

    const startTime = isMembership
      ? OPEN_TIME
      : isDayPass
        ? ""
        : selectedAvailability?.startTime || "";

    const endTime = isMembership
      ? CLOSE_TIME
      : isDayPass
        ? ""
        : selectedAvailability?.endTime || "";

    if (needsTimeSlot && (!startTime || !endTime)) {
      setSubmitError("Please select a valid available time slot.");
      return;
    }

    const priceDetails = getServicePriceDetails(
      selectedService,
      startTime
    );

    const price = priceDetails.finalPrice;

    const newItem = {
      id: `${selectedService.facilityId}-${selectedService.id}-${selectedDate}-${startTime || "date-only"}-${Date.now()}`,
      facilityId: selectedService.facilityId,
      facilityName: selectedService.facilityName,
      serviceId: selectedService.id,
      title: selectedService.name,
      price,
      originalPrice: priceDetails.originalPrice,
      discountAmount: priceDetails.discountAmount,
      discountPercentage: priceDetails.discountPercentage,
      quantity,
      date: selectedDate,
      startTime,
      endTime,
      slot: needsTimeSlot ? startTime : null,
      movie: isMovie ? movieName.trim() : "",
      total: price * quantity,
    };

    setCart((current) => [...current, newItem]);
    setSubmitError("");
    setCartOpen(true);
  }

  function removeFromCart(id) {
    setCart((current) => current.filter((item) => item.id !== id));
  }

  /* SECURE PAYMENT */

  async function handleSecurePayment() {
    if (!cart.length) {
      setSubmitError("Your booking cart is empty.");
      return;
    }

    if (submitting) return;

    if (!validateCustomerDetails()) return;

    const name = customer.name.trim();
    const email = customer.email.trim();
    const phone = customer.phone.trim();

    setSubmitError("");
    setSubmitting(true);

    try {
      const items = cart.map((item) => ({
        facilityId: item.facilityId,
        serviceId: item.serviceId,
        date: item.date,
        ...(item.startTime ? { startTime: item.startTime } : {}),
        ...(item.endTime ? { endTime: item.endTime } : {}),
        quantity: item.quantity,
        movieName: item.movie || "",
      }));

      const bookingResponse = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, email, phone },
          items,
        }),
      });

      const bookingData = await bookingResponse.json();

      if (!bookingResponse.ok || !bookingData?.success) {
        const error = new Error(
          bookingData?.error ||
            bookingData?.message ||
            "Unable to create your booking."
        );

        error.code = bookingData?.code;
        throw error;
      }

      if (!bookingData.bookingGroupReference) {
        throw new Error(
          "Booking was created without a payment group reference."
        );
      }

      const paymentResponse = await fetch(
        "/api/payment/sslcommerz",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingGroupReference:
              bookingData.bookingGroupReference,
          }),
        }
      );

      const paymentData = await paymentResponse.json();

      if (
        !paymentResponse.ok ||
        !paymentData?.success ||
        !paymentData?.paymentUrl
      ) {
        throw new Error(
          paymentData?.error ||
            paymentData?.message ||
            "Unable to start secure payment."
        );
      }

      window.location.href = paymentData.paymentUrl;
    } catch (error) {
      console.error("Booking/payment error:", error);

      setSubmitError(
        error?.code === "BOOKING_CONFLICT"
          ? "One of your selected slots was just taken by another customer. Please refresh the availability and try again."
          : error?.message ||
              "Something went wrong while preparing your payment. Please try again."
      );

      setSubmitting(false);
    }
  }

  /* LOADING */

  if (loadingFacilities) {
    return (
      <main className="min-h-screen bg-[#030712] text-white">
        <section className="px-4 pb-24 pt-32 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-white"
            >
              <FiArrowLeft size={16} />
              Back to Checkpoint
            </Link>

            <div className="mt-16 rounded-3xl border border-white/10 bg-[#07101c] p-10 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-blue-500" />
              <p className="mt-5 text-sm text-white/45">
                Loading booking options...
              </p>
            </div>
          </div>
        </section>
      </main>
    );
  }

  /* PAGE */

  return (
    <main className="min-h-screen bg-[#030712] text-white">
      <section className="px-4 pb-10 pt-28 sm:px-6 sm:pt-32">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-white"
          >
            <FiArrowLeft size={16} />
            Back to Checkpoint
          </Link>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="max-w-5xl text-3xl font-semibold tracking-[-0.05em]">
                Book your experience
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-6 text-white/50 sm:text-base">
                Select your facility, check live availability, and add
                everything you want to one booking.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-[#07101c] px-4 py-3">
              <FiClock className="text-blue-400" />
              <div>
                <p className="text-xs uppercase tracking-wider text-white/35">
                  Opening hours
                </p>
                <p className="mt-1 text-sm font-medium">
                  11:00 AM – 11:00 PM
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pb-28 sm:px-6 lg:pb-24">
        <div className="mx-auto max-w-7xl">
          {facilityError && (
            <div
              role="alert"
              className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/[0.05] px-4 py-3 text-sm text-red-300"
            >
              {facilityError}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            <div className="min-w-0">
              {/* FACILITIES */}

              <div className="rounded-3xl border border-white/10 bg-[#07101c] p-5 sm:p-7">
                <div className="mb-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                    01
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">
                    Choose a facility
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  {FACILITY_UI.map((item) => {
                    const active = selectedFacility === item.key;
                    const isPrivateCinema = item.key === "movie";

                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => handleFacilityChange(item.key)}
                        aria-pressed={active}
                        className={`group relative min-h-[160px] w-full overflow-hidden rounded-2xl border text-left transition sm:min-h-[180px] ${
                          isPrivateCinema
                            ? "col-span-2 mx-auto w-[calc(50%-0.25rem)] sm:w-[calc(50%-0.375rem)]"
                            : ""
                        } ${
                          active
                            ? "border-blue-500/60"
                            : "border-white/10 hover:border-white/20"
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          fetchPriority="low"
                          className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105 group-hover:opacity-85"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/70 to-transparent" />

                        <div className="relative flex min-h-[160px] flex-col justify-end p-3 sm:min-h-[180px] sm:p-5">
                          <div className="mb-3 flex items-center justify-end">
                            {active && (
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-500">
                                <FiCheck size={14} />
                              </span>
                            )}
                          </div>

                          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-blue-300 sm:text-[10px] sm:tracking-[0.2em]">
                            {item.label}
                          </p>

                          <h3 className="mt-1 text-base font-semibold sm:text-xl">
                            {item.title}
                          </h3>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SERVICES */}

              <div
                ref={serviceRef}
                className="mt-6 scroll-mt-28 rounded-3xl border border-white/10 bg-[#07101c] p-4 sm:scroll-mt-32 sm:p-7"
              >
                <div className="mb-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                    02
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">
                    Choose your service
                  </h2>
                </div>

                {!currentServices.length ? (
                  <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
                    <p className="text-sm text-white/45">
                      No active services are currently available.
                    </p>
                  </div>
                ) : selectedFacility === "gym" ||
                  selectedFacility === "pool" ? (
                  <div className="space-y-6 sm:space-y-7">
                    {fitnessServiceGroups.map((group) => (
                      <section key={group.title}>
                        <h3 className="mb-3 text-blue-500 text-base font-bold tracking-tight sm:text-lg">
                          {group.title}
                        </h3>

                        <div className="grid grid-cols-2 gap-2 sm:gap-3">
                          {group.services.map((service) => (
                            <ServiceCard
                              key={service.id}
                              service={service}
                              active={selectedServiceId === service.id}
                              startTime={
                                selectedServiceId === service.id
                                  ? selectedSlot
                                  : ""
                              }
                              onClick={() =>
                                handleServiceChange(service.id)
                              }
                            />
                          ))}
                        </div>
                      </section>
                    ))}

                    {ungroupedFitnessServices.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 sm:gap-3">
                        {ungroupedFitnessServices.map((service) => (
                          <ServiceCard
                            key={service.id}
                            service={service}
                            active={selectedServiceId === service.id}
                            startTime={
                              selectedServiceId === service.id
                                ? selectedSlot
                                : ""
                            }
                            onClick={() =>
                              handleServiceChange(service.id)
                            }
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:gap-3">
                    {currentServices.map((service) => (
                      <ServiceCard
                        key={service.id}
                        service={service}
                        active={selectedServiceId === service.id}
                        startTime={
                          selectedServiceId === service.id
                            ? selectedSlot
                            : ""
                        }
                        onClick={() =>
                          handleServiceChange(service.id)
                        }
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* MEMBERSHIP / DAY PASS RULES */}

              {(isMembership || isDayPass) && (
                <div
                  ref={membershipRulesRef}
                  className="mt-6 scroll-mt-28 rounded-3xl border border-blue-500/20 bg-blue-500/[0.05] p-5 sm:scroll-mt-32 sm:p-7"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                    03
                  </p>

                  <h2 className="mt-2 text-2xl font-semibold">
                    {isMembership ? "Membership Rules" : "Day Pass Rules"}
                  </h2>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    {(isMembership
                      ? [
                          {
                            title: "11:00 AM – 11:00 PM",
                            description:
                              "Come anytime during opening hours.",
                          },
                          {
                            title: "One entry per day",
                            description:
                              "Membership allows one entry per day.",
                          },
                          {
                            title: "No re-entry",
                            description:
                              "Leaving the facility ends that day's entry.",
                          },
                        ]
                      : [
                          {
                            title: "11:00 AM – 11:00 PM",
                            description:
                              "Use your day pass anytime during opening hours.",
                          },
                          {
                            title: "Selected date only",
                            description:
                              "Your day pass is valid for the date selected during booking.",
                          },
                          {
                            title: "No time slot required",
                            description:
                              "Choose your date and quantity without selecting a time slot.",
                          },
                        ]
                    ).map((rule, index) => (
                      <div
                        key={rule.title}
                        className="rounded-2xl border border-white/10 bg-[#030712] p-4"
                      >
                        <div className="flex items-start gap-3">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-xs font-semibold text-blue-300">
                            {index + 1}
                          </span>

                          <div>
                            <p className="text-sm font-medium">
                              {rule.title}
                            </p>
                            <p className="mt-1 text-xs text-white/35">
                              {rule.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* DATE */}

              <div
                ref={dateRef}
                className="mt-6 scroll-mt-28 rounded-3xl border border-white/10 bg-[#07101c] p-5 sm:scroll-mt-32 sm:p-7"
              >
                <div className="mb-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                    04
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">
                    Choose your date
                  </h2>
                  <p className="mt-2 text-sm text-white/40">
                    Select your preferred date.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#030712] p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={goToPreviousMonth}
                      disabled={isPreviousMonthDisabled}
                      aria-label="Previous month"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/50 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
                    >
                      <FiChevronLeft size={18} />
                    </button>

                    <div className="text-center">
                      <p className="text-base font-semibold">
                        {calendarMonthName} {calendarYear}
                      </p>

                      <button
                        type="button"
                        onClick={goToCurrentMonth}
                        className="mt-1 text-[10px] font-medium uppercase tracking-wider text-blue-400 transition hover:text-blue-300"
                      >
                        Today
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={goToNextMonth}
                      aria-label="Next month"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/50 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
                    >
                      <FiChevronRight size={18} />
                    </button>
                  </div>

                  <div className="mt-6 grid grid-cols-7">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                      (day) => (
                        <div
                          key={day}
                          className="pb-3 text-center text-[10px] font-semibold uppercase tracking-wider text-white/25"
                        >
                          {day}
                        </div>
                      )
                    )}
                  </div>

                  <div className="grid grid-cols-7 gap-y-1">
                    {calendarDays.map((calendarDay, index) => {
                      const targetDate = new Date(
                        calendarYear,
                        calendarMonth + calendarDay.monthOffset,
                        calendarDay.day
                      );

                      const targetYear = targetDate.getFullYear();
                      const targetMonth = targetDate.getMonth();

                      const value = formatDateValue(
                        targetYear,
                        targetMonth,
                        calendarDay.day
                      );

                      const selected = selectedDate === value;
                      const todayDate = dhakaNow.date === value;
                      const isPast = value < dhakaNow.date;
                      const outsideMonth = calendarDay.monthOffset !== 0;

                      return (
                        <button
                          key={`${calendarYear}-${calendarMonth}-${index}`}
                          type="button"
                          disabled={isPast}
                          onClick={() =>
                            handleCalendarDateClick(
                              calendarDay.day,
                              calendarDay.monthOffset
                            )
                          }
                          aria-pressed={selected}
                          aria-label={targetDate.toLocaleDateString(
                            "en-US",
                            {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}
                          className={`relative mx-auto flex h-10 w-10 items-center justify-center rounded-xl text-sm transition sm:h-11 sm:w-11 ${
                            selected
                              ? "bg-blue-600 font-semibold text-white"
                              : todayDate
                                ? "border border-blue-500/50 text-blue-300"
                                : outsideMonth
                                  ? "text-white/15"
                                  : isPast
                                    ? "cursor-not-allowed text-white/15"
                                    : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                          }`}
                        >
                          {calendarDay.day}

                          {todayDate && !selected && (
                            <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-blue-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#030712] px-4 py-3">
                  <FiCalendar
                    size={17}
                    className="shrink-0 text-blue-400"
                  />

                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-white/30">
                      Selected date
                    </p>

                    <p className="mt-1 truncate text-sm font-medium">
                      {selectedDate
                        ? (() => {
                            const parsed = parseDateValue(selectedDate);

                            return parsed
                              ? new Date(
                                  parsed.year,
                                  parsed.month,
                                  parsed.day
                                ).toLocaleDateString("en-US", {
                                  weekday: "long",
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })
                              : "Choose a date from the calendar";
                          })()
                        : "Choose a date from the calendar"}
                    </p>
                  </div>
                </div>
              </div>

              {/* TIME */}

              {needsTimeSlot && (
                <div
                  ref={timeRef}
                  className="mt-6 scroll-mt-28 rounded-3xl border border-white/10 bg-[#07101c] p-5 sm:scroll-mt-32 sm:p-7"
                >
                  <div className="mb-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                      05
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold">
                      Choose your time
                    </h2>
                    <p className="mt-2 text-sm text-white/40">
                      Select an available time slot.
                    </p>
                  </div>

                  {availabilityError && selectedDate && (
                    <div
                      role="alert"
                      className="mb-4 rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-4 text-sm text-red-300"
                    >
                      {availabilityError}
                    </div>
                  )}

                  {!selectedDate ? (
                    <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
                      <FiCalendar
                        size={22}
                        className="mx-auto text-white/20"
                      />
                      <p className="mt-3 text-sm text-white/45">
                        Select a date first
                      </p>
                    </div>
                  ) : loadingAvailability ? (
                    <div
                      className="rounded-2xl border border-white/10 bg-[#030712] p-8 text-center"
                      aria-live="polite"
                    >
                      <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-white/10 border-t-blue-500" />
                      <p className="mt-4 text-sm text-white/40">
                        Checking live availability...
                      </p>
                    </div>
                  ) : !visibleAvailabilitySlots.length ? (
                    <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
                      <FiClock
                        size={22}
                        className="mx-auto text-white/20"
                      />
                      <p className="mt-3 text-sm text-white/45">
                        No available time slots for this date.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {visibleAvailabilitySlots.map((slot) => {
                        const full = isSlotUnavailable(slot, selectedService);

                        const active = selectedSlot === slot.startTime;

                        const slotPriceDetails = getServicePriceDetails(
                          selectedService,
                          slot.startTime
                        );

                        return (
                          <button
                            key={`${slot.startTime}-${slot.endTime}`}
                            type="button"
                            disabled={full}
                            onClick={() => handleSlotChange(slot)}
                            aria-pressed={active}
                            className={`rounded-2xl border p-4 text-left transition ${
                              full
                                ? "cursor-not-allowed border-white/5 bg-white/[0.02] opacity-45"
                                : active
                                  ? "border-blue-500/70 bg-blue-500/10"
                                  : "border-white/10 bg-[#030712] hover:border-blue-500/40 hover:bg-blue-500/[0.04]"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="text-sm font-semibold">
                                  {formatSlotDisplay(slot)}
                                </span>

                                {slot.endTime &&
                                  slot.startTime !== slot.endTime && (
                                    <p className="mt-1 text-[10px] text-white/25">
                                      {formatDisplayTime(slot.startTime)} –{" "}
                                      {formatDisplayTime(slot.endTime)}
                                    </p>
                                  )}
                              </div>

                              {active && (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500">
                                  <FiCheck size={12} />
                                </span>
                              )}
                            </div>

                            {slotPriceDetails.discounted && (
                              <div className="mt-3">
                                <span className="text-sm font-semibold text-emerald-300">
                                  {formatPrice(slotPriceDetails.finalPrice)}
                                </span>
                                <span className="ml-2 text-[10px] text-white/30 line-through">
                                  {formatPrice(slotPriceDetails.originalPrice)}
                                </span>
                                <p className="mt-1 text-[10px] text-emerald-300/80">
                                  {slotPriceDetails.discountPercentage}% off
                                </p>
                              </div>
                            )}

                            <div className="mt-3">
                              {full ? (
                                <span className="text-xs text-white/30">
                                  Fully booked
                                </span>
                              ) : Number.isFinite(Number(slot.remaining)) ? (
                                <span className="text-xs text-blue-300/70">
                                  {slot.remaining} spots left
                                </span>
                              ) : (
                                <span className="text-xs text-blue-300/70">
                                  Available
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {selectedService?.exclusive && (
                    <div className="mt-5 rounded-2xl border border-blue-500/20 bg-blue-500/[0.05] p-4">
                      <p className="text-sm font-medium">
                        Private session
                      </p>
                      <p className="mt-1 text-xs leading-5 text-white/40">
                        Once this slot is booked, it becomes unavailable
                        to other customers.
                      </p>
                    </div>
                  )}

                  {selectedFacility === "playground" && (
                    <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-sm font-medium">
                        Shared playground
                      </p>
                      <p className="mt-1 text-xs leading-5 text-white/40">
                        All playground activities share the same physical
                        resource. Overlapping bookings cannot be made.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* MOVIE */}

              {isMovie && (
                <div className="mt-6 rounded-3xl border border-white/10 bg-[#07101c] p-5 sm:p-7">
                  <div className="mb-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                      06
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold">
                      Movie details
                    </h2>
                    <p className="mt-2 text-sm text-white/40">
                      Enter the movie you want to watch.
                    </p>
                  </div>

                  <input
                    value={movieName}
                    onChange={(event) => setMovieName(event.target.value)}
                    type="text"
                    maxLength={200}
                    placeholder="Enter movie name"
                    aria-label="Movie name"
                    className="h-14 w-full rounded-2xl border border-white/10 bg-[#030712] px-4 text-sm text-white outline-none placeholder:text-white/20 transition focus:border-blue-500/60"
                  />

                  <p className="mt-3 text-xs leading-5 text-white/35">
                    Minimum 10 tickets · Maximum 50 seats · ৳250 per
                    ticket · 3-hour private viewing.
                  </p>
                </div>
              )}

              {/* CUSTOMER DETAILS */}

              <div
                ref={customerDetailsRef}
                className="mt-6 scroll-mt-28 rounded-3xl border border-white/10 bg-[#07101c] p-5 sm:scroll-mt-32 sm:p-7"
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold uppercase tracking-[0.2em] text-blue-400">
                    YOUR DETAILS
                  </h2>
                  <p className="mt-2 text-sm text-white/40">
                    These details will be used for your booking and payment.
                  </p>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <CustomerInput
                    inputRef={nameInputRef}
                    error={fieldErrors.name}
                    icon={<FiUser size={16} />}
                    label="Name"
                    value={customer.name}
                    placeholder="Your full name"
                    type="text"
                    autoComplete="name"
                    onChange={(value) =>
                      setCustomer((current) => ({
                        ...current,
                        name: value,
                      }))
                    }
                    onClearError={() =>
                      setFieldErrors((current) => ({
                        ...current,
                        name: "",
                      }))
                    }
                  />

                  <CustomerInput
                    inputRef={emailInputRef}
                    error={fieldErrors.email}
                    icon={<FiMail size={16} />}
                    label="Email"
                    value={customer.email}
                    placeholder="you@example.com"
                    type="email"
                    autoComplete="email"
                    onChange={(value) =>
                      setCustomer((current) => ({
                        ...current,
                        email: value,
                      }))
                    }
                    onClearError={() =>
                      setFieldErrors((current) => ({
                        ...current,
                        email: "",
                      }))
                    }
                  />

                  <CustomerInput
                    inputRef={phoneInputRef}
                    error={fieldErrors.phone}
                    icon={<FiPhone size={16} />}
                    label="Phone"
                    value={customer.phone}
                    placeholder="+880 1XXXXXXXXX"
                    type="tel"
                    autoComplete="tel"
                    onChange={(value) =>
                      setCustomer((current) => ({
                        ...current,
                        phone: value,
                      }))
                    }
                    onClearError={() =>
                      setFieldErrors((current) => ({
                        ...current,
                        phone: "",
                      }))
                    }
                  />
                </div>
              </div>

              {/* QUANTITY */}

              {selectedFacility !== "playground" && (
                <div
                  ref={quantityRef}
                  className="mt-6 scroll-mt-28 rounded-3xl border border-white/10 bg-[#07101c] p-5 sm:scroll-mt-32 sm:p-7"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                        {isMovie ? "07" : "06"}
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold">
                        {isMovie
                          ? "Number of tickets"
                          : isMembership
                            ? "Membership quantity"
                            : "Number of people"}
                      </h2>

                      {!isDayPass && (
                        <p className="mt-2 text-sm text-white/40">
                          {isMovie
                            ? "Choose the number of seats you need."
                            : isMembership
                              ? "Membership is booked for one member at a time."
                              : "Choose how many people will use this service."}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={decreaseQuantity}
                        disabled={quantity <= minimumQuantity}
                        aria-label="Decrease quantity"
                        className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#030712] text-white/60 transition hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <FiMinus size={17} />
                      </button>

                      <span
                        className="flex h-12 min-w-16 items-center justify-center rounded-xl border border-white/10 bg-[#030712] px-4 text-lg font-semibold"
                        aria-live="polite"
                      >
                        {quantity}
                      </span>

                      <button
                        type="button"
                        onClick={increaseQuantity}
                        disabled={
                          maximumQuantity !== null &&
                          quantity >= maximumQuantity
                        }
                        aria-label="Increase quantity"
                        className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#030712] text-white/60 transition hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <FiPlus size={17} />
                      </button>
                    </div>
                  </div>

                  {maximumQuantity !== null && !isDayPass && (
                    <p className="mt-4 text-xs text-white/30">
                      Maximum per order: {maximumQuantity}
                    </p>
                  )}

                  <div className="mt-6 flex items-center justify-between rounded-2xl border border-white/10 bg-[#030712] px-4 py-4">
                    <div>
                      <p className="text-xs text-white/35">Current total</p>

                      {selectedPriceDetails.discounted && (
                        <p className="mt-1 text-xs text-white/30 line-through">
                          {formatPrice(
                            selectedPriceDetails.originalPrice * quantity
                          )}
                        </p>
                      )}

                      <p
                        className={`mt-1 text-xl font-semibold ${
                          selectedPriceDetails.discounted
                            ? "text-emerald-300"
                            : ""
                        }`}
                      >
                        {formatPrice(itemTotal)}
                      </p>

                      {selectedPriceDetails.discounted && (
                        <p className="mt-1 text-xs text-emerald-300/80">
                          You save{" "}
                          {formatPrice(
                            selectedPriceDetails.discountAmount * quantity
                          )}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={addToBooking}
                      disabled={!canAdd}
                      className="hidden h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40 sm:flex"
                    >
                      Add to booking
                      <FiPlus size={16} />
                    </button>
                  </div>

                  {!canAdd && (
                    <p className="mt-3 text-center text-xs text-white/25">
                      Select the required date
                      {needsTimeSlot ? " and an available time" : ""}
                      {isMovie ? " and movie" : ""} and complete your
                      contact details to continue.
                    </p>
                  )}
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/[0.05] px-4 py-3 text-sm leading-6 text-red-300"
                >
                  {submitError}
                </div>
              )}
            </div>

            {/* DESKTOP CART */}

            <aside className="hidden lg:block">
              <div className="sticky top-28 rounded-3xl border border-white/10 bg-[#07101c] p-5">
                <CartContent
                  cart={cart}
                  total={cartTotal}
                  count={cartCount}
                  onRemove={removeFromCart}
                  onPay={handleSecurePayment}
                  onAddMore={handleAddMore}
                  submitting={submitting}
                />
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* MOBILE STICKY BOOKING BAR */}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#030712]/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <button
            type="button"
            onClick={addToBooking}
            disabled={!canAdd}
            className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiPlus size={17} />
            Add to booking
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open booking cart, ${cartCount} items, total ${formatPrice(cartTotal)}`}
            className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#07101c] px-4 text-sm font-semibold transition hover:border-blue-500/40"
          >
            <FiShoppingBag size={17} />
            <span>{cartCount}</span>
            <span className="text-white/30">·</span>
            <span>{formatPrice(cartTotal)}</span>
          </button>
        </div>
      </div>

      {/* MOBILE CART */}

      {cartOpen && (
        <div
          className="fixed inset-0 z-[60] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Booking summary"
        >
          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-black/70"
          />

          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-3xl border border-white/10 bg-[#07101c] p-5 pb-[max(20px,env(safe-area-inset-bottom))]">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-blue-400">
                  Your booking
                </p>
                <h2 className="mt-1 text-xl font-semibold">
                  Booking summary
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close booking summary"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-white/60"
              >
                <FiX size={18} />
              </button>
            </div>

            <CartContent
              cart={cart}
              total={cartTotal}
              count={cartCount}
              onRemove={removeFromCart}
              onPay={handleSecurePayment}
              onAddMore={handleAddMore}
              submitting={submitting}
            />
          </div>
        </div>
      )}
    </main>
  );
}

/* CUSTOMER INPUT */

function CustomerInput({
  icon,
  label,
  value,
  placeholder,
  type,
  autoComplete,
  onChange,
  inputRef,
  error,
  onClearError,
}) {
  const inputId = useMemo(
    () => `customer-${label.toLowerCase().replace(/\s+/g, "-")}`,
    [label]
  );

  return (
    <div>
      <label
        htmlFor={inputId}
        className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/35"
      >
        {label}
      </label>

      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/25">
          {icon}
        </span>

        <input
          ref={inputRef}
          id={inputId}
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            onClearError?.();
          }}
          placeholder={placeholder}
          type={type}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`h-14 w-full rounded-2xl border bg-[#030712] pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/20 transition focus:border-blue-500/60 ${
            error ? "border-red-500/70" : "border-white/10"
          }`}
        />
      </div>

      {error && (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="mt-2 text-xs text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}

/* SERVICE CARD */

function ServiceCard({
  service,
  active,
  onClick,
  startTime = "",
}) {
  const unit =
    service.displayUnit === "person"
      ? "per person"
      : service.displayUnit === "ticket"
        ? "per ticket"
        : service.displayUnit === "month"
          ? "per month"
          : "per booking";

  const duration = serviceDuration(service);
  const pricing = getServicePriceDetails(service, startTime);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`relative flex min-h-[132px] w-full min-w-0 flex-col justify-between rounded-2xl border p-3 text-left transition sm:min-h-[145px] sm:p-5 ${
        active
          ? "border-blue-500/60 bg-blue-500/[0.08]"
          : "border-white/10 bg-[#030712] hover:border-white/20 hover:bg-white/[0.03]"
      }`}
    >
      <div className="w-full min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 break-words pr-1 text-sm font-semibold leading-5 sm:text-base">
            {service.name}
          </h3>

          {active && (
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500 sm:h-6 sm:w-6">
              <FiCheck size={12} />
            </span>
          )}
        </div>

        <div className="mt-2 flex flex-wrap gap-1">
          {service.membership && (
            <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-2 py-1 text-[8px] font-semibold uppercase tracking-wider text-blue-300 sm:text-[9px]">
              Membership
            </span>
          )}

          {isUntimedDayPass(service) && (
            <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-2 py-1 text-[8px] font-semibold uppercase tracking-wider text-blue-300 sm:text-[9px]">
              Date only
            </span>
          )}

          {service.movie && (
            <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-2 py-1 text-[8px] font-semibold uppercase tracking-wider text-blue-300 sm:text-[9px]">
              Any movie
            </span>
          )}

          {service.exclusive && (
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-1 text-[8px] font-semibold uppercase tracking-wider text-white/50 sm:text-[9px]">
              Private
            </span>
          )}

          {pricing.discounted && (
            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-[8px] font-semibold uppercase tracking-wider text-emerald-300 sm:text-[9px]">
              {pricing.discountPercentage}% OFF
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 flex min-w-0 items-end justify-between gap-2">
        <div className="min-w-0">
          {pricing.discounted ? (
            <>
              <p className="text-base font-semibold text-emerald-300 sm:text-xl">
                {formatPrice(pricing.finalPrice)}
              </p>

              <p className="mt-1 text-xs text-white/35 line-through">
                {formatPrice(pricing.originalPrice)}
              </p>

              <p className="mt-1 text-[9px] text-emerald-300/80 sm:text-xs">
                Save {formatPrice(pricing.discountAmount)}
              </p>
            </>
          ) : (
            <p className="text-base font-semibold sm:text-xl">
              {formatPrice(pricing.originalPrice)}
            </p>
          )}

          <p className="mt-1 break-words text-[9px] text-white/40 sm:text-xs">
            {unit}
          </p>
        </div>

        {duration && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-blue-400/30 bg-blue-500/15 px-2 py-1.5 text-[10px] font-bold leading-none text-blue-200 shadow-sm shadow-blue-950/30 sm:gap-1.5 sm:px-2.5 sm:py-2 sm:text-xs">
            <FiClock
              size={12}
              className="shrink-0 sm:h-[14px] sm:w-[14px]"
            />
            {duration} min
          </span>
        )}
      </div>
    </button>
  );
}

/* CART */

function CartContent({
  cart,
  total,
  count,
  onRemove,
  onPay,
  onAddMore,
  submitting,
}) {
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-blue-400">
            Your booking
          </p>
          <h2 className="mt-1 text-xl font-semibold">Summary</h2>
        </div>

        <div className="flex h-9 min-w-9 items-center justify-center rounded-full bg-white/[0.05] px-2 text-xs text-white/60">
          {count}
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-white/10 p-6 text-center">
          <FiShoppingBag
            className="mx-auto text-white/20"
            size={25}
          />
          <p className="mt-4 text-sm font-medium text-white/60">
            Your booking is empty
          </p>
          <p className="mt-1 text-xs leading-5 text-white/30">
            Add a facility or service to see it here.
          </p>

          <button
            type="button"
            onClick={onAddMore}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] text-sm font-semibold text-white/70 transition hover:border-blue-500/40 hover:bg-blue-500/[0.05] hover:text-white"
          >
            <FiPlus size={16} />
            Add More
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 space-y-3">
            {cart.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-white/10 bg-[#030712] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs text-white/35">
                      {item.quantity} × {formatPrice(item.price)}
                    </p>

                    {item.discountAmount > 0 && (
                      <div className="mt-2 space-y-1">
                        <p className="text-xs text-white/30 line-through">
                          Regular price:{" "}
                          {formatPrice(item.originalPrice * item.quantity)}
                        </p>

                        <p className="text-xs text-emerald-300">
                          Off-peak discount ({item.discountPercentage}%): -
                          {formatPrice(
                            item.discountAmount * item.quantity
                          )}
                        </p>
                      </div>
                    )}

                    {item.movie && (
                      <p className="mt-2 text-xs text-blue-300/70">
                        Movie: {item.movie}
                      </p>
                    )}

                    <p className="mt-2 text-xs text-white/30">
                      {item.date}
                    </p>

                    {item.slot && (
                      <p className="mt-1 text-xs text-white/30">
                        Time: {formatDisplayTime(item.slot)}
                      </p>
                    )}

                    {item.startTime &&
                      item.endTime &&
                      item.startTime !== item.endTime && (
                        <p className="mt-1 text-[10px] text-white/20">
                          {formatDisplayTime(item.startTime)} –{" "}
                          {formatDisplayTime(item.endTime)}
                        </p>
                      )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Remove ${item.title} from booking`}
                    className="shrink-0 text-xs text-white/25 transition hover:text-red-400"
                  >
                    Remove
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                  <span className="text-xs text-white/30">
                    Subtotal
                  </span>
                  <span className="text-sm font-semibold">
                    {formatPrice(item.total)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/40">Total</span>
              <span className="text-2xl font-semibold">
                {formatPrice(total)}
              </span>
            </div>

            <button
              type="button"
              onClick={onAddMore}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] text-sm font-semibold text-white/70 transition hover:border-blue-500/40 hover:bg-blue-500/[0.05] hover:text-white"
            >
              <FiPlus size={16} />
              Add More
            </button>

            <button
              type="button"
              onClick={onPay}
              disabled={submitting}
              className="mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Preparing secure payment..."
                : "Continue to secure payment"}

              {!submitting && <FiArrowRight size={16} />}
            </button>

            <p className="mt-3 text-center text-[11px] leading-5 text-white/25">
              Secure payment via SSLCommerz.
            </p>
          </div>
        </>
      )}
    </>
  );
}
