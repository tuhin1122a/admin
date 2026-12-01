import { db } from "@/lib/db";
import { fetchSoftApiGames } from "@/lib/games-catalog";

export interface ManagedGamesQuery {
  brandId?: string;
  q: string;
  currencySupported: boolean;
  limit: number;
  offset: number;
  refresh: boolean;
}

export async function getEnrichedManagedGames(params: ManagedGamesQuery) {
  const { brandId, q, currencySupported, limit, offset, refresh } = params;
  const isSpecificBrand = Boolean(brandId && brandId !== "all");

  const [catalogResult, hotGames, providerSettings, gameSettings] =
    await Promise.all([
      fetchSoftApiGames({
        brandId,
        q: isSpecificBrand ? undefined : q || undefined,
        currencySupported,
        limit: isSpecificBrand ? 500 : limit,
        offset: isSpecificBrand ? 0 : offset,
        refresh,
      }),
      db.hotGame.findMany({
        select: { id: true, gameUid: true, isActive: true, sortOrder: true },
      }),
      db.gameProviderSetting.findMany({
        select: {
          brandId: true,
          name: true,
          customName: true,
          isActive: true,
          sortOrder: true,
        },
      }),
      db.providerGameSetting.findMany({
        where: isSpecificBrand ? { brandId: String(brandId) } : undefined,
      }),
    ]);

  const hotMap = new Map(hotGames.map((h) => [h.gameUid, h]));
  const providerMap = new Map(providerSettings.map((p) => [p.brandId, p]));
  const gameSettingMap = new Map(gameSettings.map((gs) => [gs.gameUid, gs]));

  let enrichedGames = catalogResult.games.map((g, idx) => {
    const uid = String(g.game_uid || g.game_id || "");
    const bId = String(g.brand_id || "");
    const pSetting = providerMap.get(bId);
    const hotRecord = hotMap.get(uid);
    const gSetting = gameSettingMap.get(uid);

    const sortOrder = gSetting ? gSetting.sortOrder : 9999;
    const isGameActive = gSetting ? gSetting.isActive : true;
    const displayName = gSetting?.customName?.trim() || g.name;
    const displayLogo = gSetting?.img?.trim() || g.logo;

    return {
      ...g,
      name: displayName,
      originalName: g.name,
      logo: displayLogo,
      game_uid: uid,
      brand_id: bId,
      provider:
        pSetting?.customName || g.provider || pSetting?.name || `Brand #${bId}`,
      isHot: Boolean(hotRecord),
      hotGameId: hotRecord?.id || null,
      hotIsActive: hotRecord?.isActive ?? false,
      providerActive: pSetting ? pSetting.isActive : true,
      providerSortOrder: pSetting ? pSetting.sortOrder : 9999,
      sortOrder,
      hasCustomOrder: sortOrder < 9999,
      isGameActive,
      _originalIdx: idx,
    };
  });

  if (isSpecificBrand) {
    enrichedGames.sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a._originalIdx - b._originalIdx;
    });

    enrichedGames = enrichedGames.map((g, idx) => ({
      ...g,
      providerSerial: idx + 1,
    }));

    if (q) {
      const qLower = q.toLowerCase();
      enrichedGames = enrichedGames.filter(
        (g) =>
          g.name?.toLowerCase().includes(qLower) ||
          g.originalName?.toLowerCase().includes(qLower) ||
          g.game_uid.toLowerCase().includes(qLower)
      );
    }

    const filteredTotal = enrichedGames.length;
    const pagedGames = enrichedGames.slice(offset, offset + limit);

    return {
      status: catalogResult.rateLimited ? 429 : 200,
      body: {
        success: !catalogResult.rateLimited && !catalogResult.error,
        games: pagedGames,
        total: filteredTotal,
        rateLimited: Boolean(catalogResult.rateLimited),
        error: catalogResult.error,
      },
    };
  }

  enrichedGames.sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    if (a.providerSortOrder !== b.providerSortOrder) {
      return a.providerSortOrder - b.providerSortOrder;
    }
    return a._originalIdx - b._originalIdx;
  });

  return {
    status: catalogResult.rateLimited ? 429 : 200,
    body: {
      success: !catalogResult.rateLimited && !catalogResult.error,
      games: enrichedGames,
      total: catalogResult.total,
      rateLimited: Boolean(catalogResult.rateLimited),
      error: catalogResult.error,
    },
  };
}

export async function reorderBrandGames(
  brandId: string,
  items: Array<{
    gameUid: string;
    name?: string;
    img?: string;
    category?: string;
    sortOrder: number;
  }>
) {
  await db.$transaction(
    items.map((item, idx) => {
      const uid = String(item.gameUid).trim();
      const order = Number.isFinite(Number(item.sortOrder))
        ? Math.max(1, Math.trunc(Number(item.sortOrder)))
        : idx + 1;
      return db.providerGameSetting.upsert({
        where: { gameUid: uid },
        create: {
          gameUid: uid,
          brandId,
          name: item.name || `Game #${uid}`,
          img: item.img || null,
          category: item.category || "slots",
          isActive: true,
          sortOrder: order,
        },
        update: { sortOrder: order },
      });
    })
  );
}

export async function moveGameToTop(
  brandId: string,
  gameUid: string,
  meta: { name?: unknown; img?: unknown; category?: unknown }
) {
  const existingBrandGames = await db.providerGameSetting.findMany({
    where: {
      brandId,
      gameUid: { not: gameUid },
      sortOrder: { lt: 9999 },
    },
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
  });

  await db.$transaction([
    db.providerGameSetting.upsert({
      where: { gameUid },
      create: {
        gameUid,
        brandId,
        name: String(meta.name || `Game #${gameUid}`),
        img: meta.img ? String(meta.img) : null,
        category: meta.category ? String(meta.category) : "slots",
        isActive: true,
        sortOrder: 1,
      },
      update: { sortOrder: 1 },
    }),
    ...existingBrandGames.map((row, idx) =>
      db.providerGameSetting.update({
        where: { gameUid: row.gameUid },
        data: { sortOrder: idx + 2 },
      })
    ),
  ]);
}

export async function updateSingleGameSetting(
  body: Record<string, any>,
  gameUid: string,
  brandId: string
) {
  const updateData: Record<string, any> = {};
  if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
    updateData.sortOrder = Math.max(1, Math.trunc(Number(body.sortOrder)));
  }
  if (body.isActive !== undefined) {
    updateData.isActive = Boolean(body.isActive);
  }
  if (typeof body.customName === "string") {
    updateData.customName = body.customName.trim() || null;
  }
  if (typeof body.img === "string" && body.img.trim()) {
    updateData.img = body.img.trim();
  }

  if (updateData.sortOrder !== undefined && updateData.sortOrder < 9999) {
    const targetOrder = updateData.sortOrder;
    const others = await db.providerGameSetting.findMany({
      where: {
        brandId,
        gameUid: { not: gameUid },
        sortOrder: { lt: 9999 },
      },
      orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    });

    if (others.some((o) => o.sortOrder === targetOrder)) {
      await db.$transaction(
        others
          .filter((o) => o.sortOrder >= targetOrder)
          .map((o) =>
            db.providerGameSetting.update({
              where: { gameUid: o.gameUid },
              data: { sortOrder: o.sortOrder + 1 },
            })
          )
      );
    }
  }

  const saved = await db.providerGameSetting.upsert({
    where: { gameUid },
    create: {
      gameUid,
      brandId,
      name: String(body.name || `Game #${gameUid}`),
      customName: updateData.customName ?? null,
      img: updateData.img ? String(updateData.img) : null,
      category: body.category ? String(body.category) : "slots",
      isActive: updateData.isActive ?? true,
      sortOrder: updateData.sortOrder ?? 9999,
    },
    update: updateData,
  });

  if (updateData.img) {
    await db.hotGame.updateMany({
      where: { gameUid },
      data: { img: updateData.img },
    });
  }

  return saved;
}
