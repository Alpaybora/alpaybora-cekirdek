
def main():
    n = 0
    for dil in ('tr', 'en'):
        for i, k in enumerate(KARELER, 1):
            kare = {'kaynak': ham(dil, k['ham']), 'baslik': k[dil][0], 'alt': k[dil][1], 'sira': i}
            for hedef, (W, H) in (('ios', (1290, 2796)), ('play', (1080, 1920))):
                kaydet(ciz(W, H, kare, dil), os.path.join(HAM, 'tanitim', hedef, f'{dil}_{i}.jpg')); n += 1
    print(n, 'kare:', os.path.join(HAM, 'tanitim'))

if __name__ == '__main__':
    main()
