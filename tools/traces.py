from search import rng, save, np, math


def evolve_branches():
    # A typed tree program. A branch executes a stroke followed by a left and a right subtree.
    r = rng(29)

    def grow(depth):
        if depth == 0 or (depth <= 3 and r.random() < 0.23):
            return ()
        return (
            r.uniform(0.16, 0.84),
            r.uniform(0.16, 0.84),
            r.uniform(0.7, 1.23),
            grow(depth - 1),
            grow(depth - 1),
        )

    def walk(tree, path=()):
        yield path
        if tree:
            yield from walk(tree[3], path + (3,))
            yield from walk(tree[4], path + (4,))

    def replace(t, path, other):
        if not path:
            return other
        i = path[0]
        return t[:i] + (replace(t[i], path[1:], other),) + t[i + 1 :]

    def cut(t):
        choices = list(walk(t))
        path = choices[r.integers(len(choices))]
        for i in path:
            t = t[i]
        return t, path

    def evaluate(tree):
        cells = set()
        score = 0
        lines = []

        def node(t, x, y, z, a, d):
            nonlocal score
            if not t:
                return
            l = t[2] * 1.17 * 0.79**d
            i = len(lines)
            x1 = x + l * math.sin(a)
            y1 = y + l * math.cos(a)
            key = round(5 * x1), round(5 * y1)
            score += (
                -1
                if key in cells
                else (1 if y1 > 0.82 and y1 < 4.4 and abs(x1) < 2.85 else -0.22)
            )
            cells.add(key)
            lines.append([x, y, x1, y1, d])
            node(t[3], x1, y1, z, a * 0.89 - t[0], d + 1)
            node(t[4], x1, y1, z, a * 0.89 + t[1], d + 1)

        node(tree, 0, 0, 0, 0, 0)
        return score, lines

    pool = [grow(6) for _ in range(65)]
    hist = []
    for i in range(39):
        pool.sort(key=lambda t: -evaluate(t)[0])
        score, lines = evaluate(pool[0])
        hist.append(dict(score=score, lines=np.array(lines)))
        new = pool[:4]
        while len(new) < len(pool):
            p = pool[r.integers(14)]
            child = replace(
                p,
                cut(p)[1],
                grow(3) if r.random() < 0.35 else cut(pool[r.integers(17)])[0],
            )
            if max(map(len, walk(child))) <= 9:
                new.append(child)
        pool = new
    save(4, history=hist)


def mo():
    from pymoo.algorithms.moo.nsga2 import NSGA2
    from pymoo.algorithms.moo.nsga3 import NSGA3
    from pymoo.algorithms.moo.moead import MOEAD
    from pymoo.util.ref_dirs import get_reference_directions as dirs
    from pymoo.optimize import minimize
    from pymoo.core.problem import Problem

    class Design(Problem):
        def _evaluate(self, x, out, *a, **kw):
            # distance to extreme designs. Off-front traits cost all objectives.
            if self.n_obj == 2:
                u, v, w = x.T
                loss = (
                    0.84 * (v - 0.12 - 0.71 * u) ** 2
                    + 0.49 * (w - 0.3 - 0.46 * (1 - u)) ** 2
                )
                out["F"] = np.array([(1 - u) ** 2 + loss, u * u + loss]).T
            else:
                a, b, c, e = x.T
                penalty = 1.6 * (a + b + c - 1) ** 2 + 0.56 * (e - 0.61) ** 2
                out["F"] = np.array(
                    [
                        (1 - a) ** 2 + b * b + c * c + penalty,
                        (1 - b) ** 2 + a * a + c * c + penalty,
                        (1 - c) ** 2 + a * a + b * b + penalty,
                    ]
                ).T

    for key, alg in [
        (5, NSGA2(pop_size=36)),
        (8, MOEAD(ref_dirs=dirs("das-dennis", 2, n_partitions=24), n_neighbors=6)),
        (10, NSGA3(ref_dirs=dirs("das-dennis", 3, n_partitions=12))),
    ]:
        obj = 3 if key == 10 else 2
        hist = []

        def record(a):
            x, f = a.pop.get("X", "F")
            order = np.argsort(x[:, 0]) if key == 5 else np.arange(len(x))
            if key == 10 and hist:
                from scipy.optimize import linear_sum_assignment
                from scipy.spatial.distance import cdist

                order = linear_sum_assignment(cdist(hist[-1]["f"], f))[1]
            hist.append(dict(x=x[order].copy(), f=f[order].copy()))

        minimize(
            Design(n_var=obj + 1, n_obj=obj, xl=0, xu=1),
            alg,
            ("n_gen", 31),
            callback=record,
            seed=28,
        )
        save(key, history=hist)


def es():
    r = rng(905)
    x = np.zeros(9) + 0.16
    target = np.array([0.94, 0.84, 0.73, 0.79, 0.52, 0.65, 0.51, 0.72, 0.37])

    def loss(x):
        return np.linalg.norm(x - target)

    sigma = 0.16
    hist = [x.copy()]
    attempt = []
    for i in range(280):
        trial = np.clip(x + r.normal(size=9) * sigma, 0, 1)
        win = loss(trial) < loss(x)
        attempt.append(int(win))
        if win:
            x = trial
            hist.append(x.copy())
        if i % 10 == 9:
            sigma *= 1.2 if sum(attempt[-10:]) > 2 else 0.76
    save(6, history=hist, accepted=attempt)


def neural():
    import neat

    cfg = neat.Config(
        neat.DefaultGenome,
        neat.DefaultReproduction,
        neat.DefaultSpeciesSet,
        neat.DefaultStagnation,
        "tools/neat.cfg",
    )
    pop = neat.Population(cfg)
    hist = []

    def evaluate(genomes, c):
        for _, g in genomes:
            net = neat.nn.FeedForwardNetwork.create(g, c)
            y = np.array(
                [net.activate([i, j])[0] for i, j in ((0, 0), (1, 0), (0, 1), (1, 1))]
            )
            g.fitness = 4.0 - sum((y - np.array([0, 1, 1, 0])) ** 2)
            g.predictions = y
        g = max((g for _, g in genomes), key=lambda g: g.fitness)
        hist.append(
            dict(
                score=g.fitness,
                edges=[
                    [i, j, con.weight]
                    for (i, j), con in g.connections.items()
                    if con.enabled
                ],
                y=g.predictions,
            )
        )

    pop.run(evaluate, 400)
    save(7, history=hist)
    print("NEAT", len(hist), hist[-1])


def ep(seed=769):
    # Mutate finite-state predictors for a cyclic sequence of pitch classes.
    r = rng(seed)
    seq = np.array([0, 4, 2, 6, 4, 2, 1, 3, 2, 0, 5, 4, 1, 2, 3, 1])
    n = 82
    k = 19
    x = r.integers(k, size=(n, k, 7))
    y = r.integers(7, size=(n, k))
    hist = []
    for t in range(178):
        choices = np.repeat(np.arange(n), 2)
        x = x[choices]
        y = y[choices]
        index = np.arange(1, 2 * n, 2)
        for _ in range(2):
            x[index, r.integers(k, size=n), r.integers(7, size=n)] = r.integers(
                k, size=n
            )
            y[index, r.integers(k, size=n)] = r.integers(7, size=n)
        ix = np.arange(n * 2)
        states = np.zeros(n * 2, dtype=int)
        p = []
        for note in np.tile(seq, 2):
            p.append(y[ix, states])
            states = x[ix, states, note]
        score = (np.array(p).T == np.tile(seq, 2)).sum(1)
        rank = np.argsort(-score - r.random(len(score)) * 0.1)[:n]
        x = x[rank]
        y = y[rank]
        hist.append(dict(score=score[rank[0]], notes=np.array(p).T[rank[0], :32]))
    save(9, history=hist, target=seq)


if __name__ == "__main__":
    neural()
    mo()
    evolve_branches()
    es()
    ep()
