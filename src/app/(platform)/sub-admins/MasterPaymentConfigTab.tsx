/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import MasterPaymentNumbersCard from "./MasterPaymentNumbersCard";
import SubAgentPackagesCard from "./SubAgentPackagesCard";

interface MasterPaymentConfigTabProps {
  paymentMethods: any[];
  packages: any[];
  setPaymentMethods: (m: any[]) => void;
  setPackages: (p: any[]) => void;
}

export default function MasterPaymentConfigTab({
  paymentMethods,
  packages,
  setPaymentMethods,
  setPackages,
}: MasterPaymentConfigTabProps) {
  const [savingConfig, setSavingConfig] = useState(false);

  const saveMasterConfig = async (payload: {
    paymentMethods?: any[];
    packages?: any[];
  }) => {
    try {
      setSavingConfig(true);
      const res = await fetch("/api/sub-admins/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_MASTER_CONFIG",
          ...payload,
        }),
      });
      const json = await res.json();
      return res.ok ? json : null;
    } finally {
      setSavingConfig(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <MasterPaymentNumbersCard
        paymentMethods={paymentMethods}
        savingConfig={savingConfig}
        onSaveMethods={(nextMethods) =>
          saveMasterConfig({ paymentMethods: nextMethods })
        }
        setPaymentMethods={setPaymentMethods}
      />

      <SubAgentPackagesCard
        packages={packages}
        onSavePackages={(nextPkgs) => saveMasterConfig({ packages: nextPkgs })}
        setPackages={setPackages}
      />
    </div>
  );
}
