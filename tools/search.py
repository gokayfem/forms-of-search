"""Deterministic solver traces. Frames interpolate between discrete recorded populations."""

import numpy as np, random, json, pathlib, math

root = pathlib.Path("data")
root.mkdir(exist_ok=True)


def rng(i):
    random.seed(i)
    return np.random.default_rng(i)


def save(i, **kw):
    def conv(x):
        if isinstance(x, np.ndarray):
            return np.round(x, 6).tolist()
        if isinstance(x, np.number):
            return x.item()
        raise TypeError(x)

    (root / f"{i}.json").write_text(json.dumps(kw, default=conv, separators=(",", ":")))


def genetic():
    r = rng(118)
    x = (r.random((26, 48)) < 0.239).astype(float)
    history = []
    for i in range(33):
        score = x.sum(1)
        order = (-score).argsort()
        history.append(x[order].reshape(len(x), 4, 12).mean(2))

        def parent():
            a = r.integers(0, len(x), size=(26, 3))
            return x[a[np.arange(26), score[a].argmax(1)]]

        y = np.where(r.random((26, 48)) < 0.5, parent(), parent())
        y = np.where(r.random(y.shape) < 0.022, 1 - y, y)
        y[0] = x[order[0]]
        x = y
    save(1, pop=history)


def de():
    r = rng(158)
    n = 41
    x = r.uniform([-8, -3, -6], [8, 5, 5], (n, 3))

    def loss(p):
        y = p * np.array([0.8, 1.25, 1.0])
        return np.sum(y * y + 0.38 * (1 - np.cos(3.8 * y)), axis=-1)

    hist = []
    moves = []
    for _ in range(44):
        hist.append(x.copy())
        ix = np.array(
            [r.choice(np.delete(np.arange(n), j), 3, replace=False) for j in range(n)]
        ).T
        a, b, c = x[ix]
        trial = np.clip(a + 0.63 * (b - c), [-8, -3, -6], [8, 5, 5])
        cr = r.random(x.shape) < 0.75
        cr[np.arange(n), r.integers(0, 3, n)] = True
        u = np.where(cr, trial, x)
        update = loss(u) < loss(x)
        x[update] = u[update]
        moves.append([*ix[:, 0], int(update[0])])
    save(2, pop=hist, moves=moves)


def covariance():
    import cma

    opt = cma.CMAEvolutionStrategy(
        [-4.0, -1.8], 2.25, dict(seed=13, popsize=25, verbose=-9)
    )
    hist = []

    def fn(a):
        x, y = a
        u = x - 2.7
        v = y - 1.2
        return u * u * 0.028 + (v - 0.46 * u - 0.04 * u * u) ** 2

    for g in range(32):
        x = opt.ask()
        w, R = np.linalg.eigh(opt.C * opt.sigma**2)
        hist.append(
            dict(
                mu=opt.mean.copy(),
                samples=np.array(x),
                cov=opt.C.copy() * opt.sigma**2,
                cost=fn(opt.mean),
            )
        )
        opt.tell(x, list(map(fn, x)))
    save(3, history=hist)


if __name__ == "__main__":
    genetic()
    de()
    covariance()
