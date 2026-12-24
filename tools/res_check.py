# toy numbers for assets/anim/f-residual-connection.js
p10 = 0.5 ** 10
assert abs(p10 - 0.0009765625) < 1e-12
assert round(p10, 3) == 0.001          # signal after 10 plain blocks
assert 1 / p10 == 1024                 # ratio residual/plain
assert 4.0 + 0.5 == 4.5                # y = F(x) + x toy
assert (1 + 0) ** 10 == 1.0            # residual factor (1 + F') with F' ~ 0
assert 2 * 12 == 24                    # skips per block x blocks
assert f"{0.5 ** 50:.0e}" == "9e-16"   # plain 50-block signal
assert 0.5 ** 50 < 1e-15
print("ALL OK")